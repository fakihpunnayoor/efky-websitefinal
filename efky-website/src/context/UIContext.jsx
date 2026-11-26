import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'

/*
  UI state + the CART.
  This provider is created fresh for each signed-in account (see UserScope in App.jsx),
  so one account's cart can never leak into another's. The cart itself is saved in the
  database against the account, which is why it comes back when you sign in again.
*/

const UIContext = createContext(null)

// combine the saved cart with anything added while it was loading
const mergeCarts = (saved, added) => {
  const out = [...saved]
  for (const item of added) {
    const i = out.findIndex((c) => c.id === item.id)
    if (i >= 0) out[i] = { ...out[i], qty: out[i].qty + item.qty }
    else out.push(item)
  }
  return out
}

export function UIProvider({ userId, children }) {
  const [toasts, setToasts] = useState([])
  const [cartItems, setCartItems] = useState([])
  const [cartLoaded, setCartLoaded] = useState(!userId)
  const [isCartOpen, setCartOpen] = useState(false)
  const [ordersOpen, setOrdersOpen] = useState(false)
  const [focusOrderId, setFocusOrderId] = useState(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const toastCounter = useRef(0)
  const lastSaved = useRef('[]')

  const toast = useCallback((message, type = 'success') => {
    const id = `t-${++toastCounter.current}`
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200)
  }, [])

  // ---- load this account's cart
  useEffect(() => {
    if (!userId) return
    let cancelled = false
    let attempts = 0
    const load = async () => {
      try {
        const saved = await api.getCart()
        if (cancelled) return
        lastSaved.current = JSON.stringify(saved)
        setCartItems((added) => mergeCarts(saved, added))
        setCartLoaded(true)
      } catch {
        if (cancelled) return
        if (++attempts < 4) setTimeout(load, 2000 * attempts)
        else toast('Could not load your saved cart. Please refresh.', 'info')
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [userId, toast])

  // ---- save it whenever it changes (never before the saved cart has loaded)
  const latest = useRef(cartItems)
  latest.current = cartItems

  useEffect(() => {
    if (!userId || !cartLoaded) return
    const json = JSON.stringify(cartItems)
    if (json === lastSaved.current) return
    const timer = setTimeout(async () => {
      try {
        await api.saveCart(cartItems)
        lastSaved.current = json
      } catch {
        toast('Could not save your cart. Check your connection.', 'info')
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [cartItems, cartLoaded, userId, toast])

  // closing / leaving the tab: don't lose a change made in the last half second
  useEffect(() => {
    if (!userId || !cartLoaded) return
    const flush = () => {
      const json = JSON.stringify(latest.current)
      if (json === lastSaved.current) return
      lastSaved.current = json
      api.saveCart(latest.current, { keepalive: true }).catch(() => {})
    }
    const onHide = () => document.visibilityState === 'hidden' && flush()
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', flush)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', flush)
    }
  }, [userId, cartLoaded])

  const addToCart = useCallback(
    (item) => {
      if (!userId) return // carts belong to accounts
      setCartItems((prev) => {
        const existing = prev.find((c) => c.id === item.id)
        if (existing) return prev.map((c) => (c.id === existing.id ? { ...c, qty: c.qty + item.qty } : c))
        return [...prev, item]
      })
    },
    [userId],
  )

  const removeFromCart = useCallback((id) => {
    setCartItems((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const updateQty = useCallback(
    (id, qty) => {
      if (qty < 1) {
        removeFromCart(id)
        return
      }
      setCartItems((prev) => prev.map((c) => (c.id === id ? { ...c, qty } : c)))
    },
    [removeFromCart],
  )

  // after an order the cart is emptied and that is saved straight away
  const clearCart = useCallback(() => {
    setCartItems([])
    if (!userId) return
    api
      .saveCart([])
      .then(() => {
        lastSaved.current = '[]'
      })
      .catch(() => {})
  }, [userId])

  const cartCount = cartItems.reduce((sum, c) => sum + c.qty, 0)

  return (
    <UIContext.Provider
      value={{
        toasts,
        toast,
        cartItems,
        cartLoaded,
        cartCount,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        isCartOpen,
        openCart: () => setCartOpen(true),
        closeCart: () => setCartOpen(false),
        ordersOpen,
        focusOrderId,
        openOrders: (orderId = null) => {
          setFocusOrderId(orderId)
          setOrdersOpen(true)
        },
        closeOrders: () => setOrdersOpen(false),
        accountOpen,
        openAccount: () => setAccountOpen(true),
        closeAccount: () => setAccountOpen(false),
      }}
    >
      {children}
    </UIContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useUI() {
  const ctx = useContext(UIContext)
  if (!ctx) throw new Error('useUI must be inside UIProvider')
  return ctx
}
