import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from '../lib/router'
import { useUI } from './UIContext'
import { api } from '../lib/api'
import { computeTotals, findGift } from '../lib/pricing'
import { generateOrderId } from '../lib/ids'

/*
  Everything about the checkout journey lives here:
    mode 'cart'    -> checkout shows everything in the cart ("Checkout" button)
    mode 'buynow'  -> checkout shows ONLY the product "Shop Now" was clicked on
*/

const CheckoutContext = createContext(null)
const EMPTY = { mode: 'cart', buyItems: [], addressId: null, pending: null, giftCode: '' }

export function CheckoutProvider({ userId, children }) {
  const { navigate } = useRouter()
  const { cartItems, cartLoaded, updateQty, removeFromCart, clearCart } = useUI()

  // the in-progress checkout is remembered per account (and only for this browser tab)
  const SESSION_KEY = `efky.checkout.v1.${userId}`
  const [session, setSession] = useState(() => {
    if (!userId) return EMPTY
    try {
      return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(SESSION_KEY)) }
    } catch {
      return EMPTY
    }
  })
  const [addresses, setAddresses] = useState([])
  const [addressesLoading, setAddressesLoading] = useState(true)
  const [addressesError, setAddressesError] = useState('')
  const inflight = useRef(new Map())

  useEffect(() => {
    if (!userId) return
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
    } catch {
      /* ignore */
    }
  }, [session, userId, SESSION_KEY])

  // ---- addresses
  const reloadAddresses = useCallback(async () => {
    if (!userId) {
      setAddresses([])
      setAddressesLoading(false)
      return
    }
    setAddressesLoading(true)
    setAddressesError('')
    try {
      setAddresses(await api.listAddresses())
    } catch (e) {
      setAddressesError(e.message || 'Could not load addresses')
    } finally {
      setAddressesLoading(false)
    }
  }, [userId])

  useEffect(() => {
    reloadAddresses()
  }, [reloadAddresses])

  const saveAddress = useCallback(async (form) => {
    const saved = await api.saveAddress(form)
    setAddresses((prev) => {
      const exists = prev.some((a) => a.id === saved.id)
      return exists ? prev.map((a) => (a.id === saved.id ? saved : a)) : [...prev, saved]
    })
    setSession((s) => ({ ...s, addressId: saved.id })) // the address you just saved is the one used
    return saved
  }, [])

  const selectAddress = useCallback((id) => setSession((s) => ({ ...s, addressId: id })), [])

  // ---- items
  const items = session.mode === 'buynow' ? session.buyItems : cartItems
  // the saved cart arrives from the database a moment after the page opens
  const itemsReady = session.mode === 'buynow' || cartLoaded
  const totals = useMemo(() => computeTotals(items, session.giftCode), [items, session.giftCode])

  const startCartCheckout = useCallback(() => {
    setSession((s) => ({ ...s, mode: 'cart', pending: null }))
    navigate('/checkout')
  }, [navigate])

  const startBuyNow = useCallback(
    (item) => {
      setSession((s) => ({ ...s, mode: 'buynow', buyItems: [{ ...item, qty: item.qty ?? 1 }], pending: null }))
      navigate('/checkout')
    },
    [navigate],
  )

  const setItemQty = useCallback(
    (id, qty) => {
      if (session.mode === 'cart') return updateQty(id, qty)
      setSession((s) => ({
        ...s,
        buyItems: qty < 1 ? s.buyItems.filter((i) => i.id !== id) : s.buyItems.map((i) => (i.id === id ? { ...i, qty } : i)),
      }))
    },
    [session.mode, updateQty],
  )

  const removeItem = useCallback(
    (id) => {
      if (session.mode === 'cart') return removeFromCart(id)
      setSession((s) => ({ ...s, buyItems: s.buyItems.filter((i) => i.id !== id) }))
    },
    [session.mode, removeFromCart],
  )

  const selectedAddress = addresses.find((a) => a.id === session.addressId) ?? null

  // ---- gift card
  const applyGift = useCallback((code) => {
    const gift = findGift(code)
    if (!gift) return { ok: false }
    setSession((s) => ({ ...s, giftCode: gift.code }))
    return { ok: true, gift }
  }, [])
  const removeGift = useCallback(() => setSession((s) => ({ ...s, giftCode: '' })), [])

  // ---- placing an order
  // 1) beginOrder() reserves the Order ID and remembers what is being ordered
  const beginOrder = useCallback(
    (method) => {
      const pending = {
        id: generateOrderId(),
        method, // 'cod' | 'upi' | 'whatsapp'
        source: session.mode,
        items: items.map(({ productId, name, size, qty, price, mrp, accent, bg, image }) => ({
          productId, name, size, qty, price, mrp, accent, bg, image,
        })),
        address: selectedAddress,
        totals,
      }
      setSession((s) => ({ ...s, pending }))
      return pending
    },
    [items, selectedAddress, session.mode, totals],
  )

  // 2) placePending() saves it (once, even if React renders twice)
  const placePending = useCallback((pending) => {
    if (inflight.current.has(pending.id)) return inflight.current.get(pending.id)
    const promise = api
      .createOrder({
        id: pending.id,
        // Cash on Delivery is confirmed straight away; UPI / WhatsApp wait for our team
        status: pending.method === 'cod' ? 'packing' : 'pending',
        paymentMethod: pending.method,
        items: pending.items,
        amount: pending.totals.amount,
        offerPrice: pending.totals.offerPrice,
        serviceCharge: pending.totals.serviceCharge,
        deliveryCharge: pending.totals.deliveryCharge,
        giftCode: pending.totals.giftCode,
        discount: pending.totals.discount,
        total: pending.totals.total,
        address: pending.address,
      })
      .catch((e) => {
        inflight.current.delete(pending.id) // allow "Try again"
        throw e
      })
    inflight.current.set(pending.id, promise)
    return promise
  }, [])

  // 3) finishOrder() tidies up once it is saved
  const finishOrder = useCallback(
    (pending) => {
      if (pending.source === 'cart') clearCart()
      setSession((s) => ({
        ...s,
        pending: null,
        giftCode: '',
        buyItems: pending.source === 'buynow' ? [] : s.buyItems,
      }))
    },
    [clearCart],
  )

  return (
    <CheckoutContext.Provider
      value={{
        mode: session.mode,
        items,
        itemsReady,
        totals,
        pending: session.pending,
        addresses,
        addressesLoading,
        addressesError,
        reloadAddresses,
        saveAddress,
        selectAddress,
        selectedAddress,
        giftCode: totals.giftCode,
        applyGift,
        removeGift,
        startCartCheckout,
        startBuyNow,
        setItemQty,
        removeItem,
        beginOrder,
        placePending,
        finishOrder,
      }}
    >
      {children}
    </CheckoutContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCheckout() {
  const ctx = useContext(CheckoutContext)
  if (!ctx) throw new Error('useCheckout must be inside CheckoutProvider')
  return ctx
}
