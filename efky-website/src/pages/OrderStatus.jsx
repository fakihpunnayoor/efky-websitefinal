import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import SiteNav from '../components/SiteNav'
import { IconBox, IconCash, IconPin, IconUpi, IconWhatsApp } from '../components/checkout/icons'
import { useCheckout } from '../context/CheckoutContext'
import { Link, useRouter } from '../lib/router'
import { api } from '../lib/api'
import { MIN_BUFFER_MS, ORDERS_REDIRECT_MS, money } from '../lib/config'
import { orderMessage, waLink } from '../lib/whatsapp'
import usePageChrome from '../lib/usePageChrome'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const METHOD = {
  cod: { label: 'Cash on Delivery', note: 'Pay when your order arrives' },
  upi: { label: 'UPI Payment', note: 'Our team will contact you within 24 hours' },
  whatsapp: { label: 'Order via WhatsApp', note: 'Confirm by sending the message on WhatsApp' },
}

// /order/:id — green "Confirming Order" screen, then "Order Confirmed"
export default function OrderStatus({ params }) {
  const { id } = params
  const { pending, placePending, finishOrder } = useCheckout()
  const { navigate } = useRouter()
  usePageChrome('Order | EFKY')

  const pendingRef = useRef(pending) // the order being placed when this page opened
  const justPlaced = pending?.id === id && (pending?.method === 'cod' || pending?.method === 'upi')
  // start straight on "Confirming Order" when we have just placed a Cash on Delivery order
  const [phase, setPhase] = useState(justPlaced ? 'confirming' : 'loading') // loading | confirming | confirmed | error | missing
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [placedNow, setPlacedNow] = useState(false) // true only right after this visit placed the order
  const [secondsLeft, setSecondsLeft] = useState(null)

  useEffect(() => {
    let cancelled = false
    const cur = pendingRef.current
    const p = cur && cur.id === id && (cur.method === 'cod' || cur.method === 'upi') ? cur : null

    async function run() {
      if (p) {
        // just placed with Cash on Delivery: save it, and show the buffering screen for a moment
        setPhase('confirming')
        try {
          const [saved] = await Promise.all([placePending(p), sleep(MIN_BUFFER_MS)])
          if (cancelled) return
          finishOrder(p)
          setOrder(saved)
          setPlacedNow(true)
          setPhase('confirmed')
        } catch (e) {
          // maybe it was already saved (page reloaded mid-way)
          const existing = await api.getOrder(id).catch(() => null)
          if (cancelled) return
          if (existing) {
            finishOrder(p)
            setOrder(existing)
            setPhase('confirmed')
          } else {
            setError(e.message || 'We could not place your order.')
            setPhase('error')
          }
        }
        return
      }
      // opened from a link / WhatsApp order / page refresh: load the saved order
      setPhase('loading')
      try {
        const found = await api.getOrder(id)
        if (cancelled) return
        setOrder(found)
        setPhase(found ? 'confirmed' : 'missing')
      } catch (e) {
        if (cancelled) return
        setError(e.message || 'We could not load this order.')
        setPhase('error')
      }
    }

    run()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, attempt])

  // After "Order Confirmed" has been on screen for a few seconds, go to Your Orders automatically
  useEffect(() => {
    if (!(phase === 'confirmed' && placedNow)) return
    const end = Date.now() + ORDERS_REDIRECT_MS
    setSecondsLeft(Math.ceil(ORDERS_REDIRECT_MS / 1000))
    const tick = setInterval(() => {
      const left = end - Date.now()
      if (left <= 0) {
        clearInterval(tick)
        navigate('/orders')
      } else {
        setSecondsLeft(Math.ceil(left / 1000))
      }
    }, 250)
    return () => clearInterval(tick)
  }, [phase, placedNow, navigate])

  const busy = phase === 'loading' || phase === 'confirming'
  const isWhatsApp = order?.paymentMethod === 'whatsapp'
  const method = METHOD[order?.paymentMethod] ?? METHOD.cod
  const a = order?.address

  return (
    <div className="pp">
      <SiteNav />
      <main className="ord">
        <div className="ord-glow" aria-hidden />

        <div className="ord-center" aria-live="polite">
          {busy && (
            <motion.div key="busy" className="ord-state" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <div className="ord-spinner" role="status" aria-label="Loading">
                <svg className="ord-ring" viewBox="0 0 100 100" aria-hidden="true">
                  <circle className="ord-spinner-track" cx="50" cy="50" r="42" />
                  <circle className="ord-spinner-arc" cx="50" cy="50" r="42" />
                </svg>
                <IconBox size={30} />
              </div>
              <h1 className="ord-title">{phase === 'confirming' ? 'Confirming Order' : 'Loading Order'}</h1>
              <p className="ord-sub">
                {phase === 'confirming' ? 'Hang tight while we place your order' : 'Just a moment'}
                <span className="ord-dots" aria-hidden>
                  <i />
                  <i />
                  <i />
                </span>
              </p>
            </motion.div>
          )}

          {phase === 'confirmed' && order && (
            <motion.div key="done" className="ord-state" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
              <div className="ord-check" aria-hidden>
                <svg viewBox="0 0 52 52">
                  <circle className="ord-check-ring" cx="26" cy="26" r="24" />
                  <path className="ord-check-mark" d="M14 27.5 22.5 36 38.5 18" />
                </svg>
              </div>
              <h1 className="ord-title">{isWhatsApp ? 'Order Requested' : 'Order Confirmed'}</h1>
              <p className="ord-sub">
                {isWhatsApp
                  ? 'Send the pre-filled WhatsApp message to confirm your order.'
                  : order.paymentMethod === 'upi'
                    ? 'Thank you! Our team will contact you within 24 hours about the payment.'
                    : 'Thank you! Your order is being packed.'}
              </p>

              <div className="ord-card">
                <div className="ord-row">
                  <span className="ord-row-icon">
                    <IconPin />
                  </span>
                  <div className="ord-row-body">
                    <span className="ord-row-label">Delivery address</span>
                    {a ? (
                      <p className="ord-row-text">
                        <strong>{a.name}</strong>
                        {a.phone ? ` · ${a.phone}` : ''}
                        <br />
                        {a.house}, {a.area}
                        <br />
                        {a.city}, {a.state} — {a.pincode}
                        {a.landmark ? (
                          <>
                            <br />
                            Landmark: {a.landmark}
                          </>
                        ) : null}
                      </p>
                    ) : (
                      <p className="ord-row-text">—</p>
                    )}
                  </div>
                </div>

                <div className="ord-row">
                  <span className="ord-row-icon">
                    {isWhatsApp ? <IconWhatsApp /> : order.paymentMethod === 'upi' ? <IconUpi /> : <IconCash />}
                  </span>
                  <div className="ord-row-body">
                    <span className="ord-row-label">Payment method</span>
                    <p className="ord-row-text">
                      <strong>{method.label}</strong>
                      <br />
                      {method.note}
                    </p>
                  </div>
                </div>

                <div className="ord-total">
                  <span>
                    {order.items.reduce((s, i) => s + i.qty, 0)} item(s)
                    {order.discount > 0 ? ` · Gift card −${money(order.discount)}` : ''}
                  </span>
                  <strong>{money(order.total)}</strong>
                </div>
              </div>

              <div className="ord-actions">
                <button type="button" className="ord-btn ord-btn--primary" onClick={() => navigate('/orders')}>
                  View My Orders
                </button>
                {isWhatsApp ? (
                  <a
                    className="ord-btn ord-btn--ghost"
                    href={waLink(orderMessage(order))}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open WhatsApp
                  </a>
                ) : (
                  <Link to="/products" className="ord-btn ord-btn--ghost">
                    Continue Shopping
                  </Link>
                )}
              </div>

              {placedNow && secondsLeft !== null && (
                <p className="ord-redirect" role="status">
                  Taking you to Your Orders in {secondsLeft}s…
                </p>
              )}
            </motion.div>
          )}

          {(phase === 'error' || phase === 'missing') && (
            <div className="ord-state">
              <h1 className="ord-title">{phase === 'missing' ? 'Order not found' : 'Something went wrong'}</h1>
              <p className="ord-sub">
                {phase === 'missing' ? "We couldn't find an order with this ID on this device." : error}
              </p>
              <div className="ord-actions">
                {phase === 'error' && (
                  <button type="button" className="ord-btn ord-btn--primary" onClick={() => setAttempt((n) => n + 1)}>
                    Try again
                  </button>
                )}
                <Link to="/products" className="ord-btn ord-btn--ghost">
                  Back to Products
                </Link>
              </div>
            </div>
          )}
        </div>

        {phase === 'confirmed' && order && <p className="ord-id">Order ID: {order.id}</p>}
      </main>
    </div>
  )
}
