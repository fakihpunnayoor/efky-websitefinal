import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { IconClose, IconWhatsApp } from './icons'
import { UPI_VERIFICATION_CODE, WHATSAPP_NUMBER } from '../../lib/config'

// UPI Payment pop-up. The wording lives here — edit it freely.
export default function UpiModal({ order, busy, onConfirm, onClose }) {
  useEffect(() => {
    if (!order) return
    const onKey = (e) => e.key === 'Escape' && !busy && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [order, busy, onClose])

  // "For more details, contact" -> WhatsApp, with the Product ID(s) and Order ID
  const message = order
    ? `Hi efky Store! 👋 I need assistance with my UPI payment.\nProduct ID: ${order.items.map((i) => i.productId).join(', ')}\nOrder ID: ${order.id}`
    : ''
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

  return (
    <AnimatePresence>
      {order && (
        <>
          <motion.div
            className="au-backdrop up-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !busy && onClose()}
          />
          <div className="au-wrap">
            <motion.div
              className="au-card up-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="upi-title"
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 28, scale: 0.96 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            >
              <button type="button" className="au-close" onClick={onClose} disabled={busy} aria-label="Close">
                <IconClose size={16} />
              </button>

              <h2 id="upi-title" className="up-title">
                Complete Your Order with UPI
              </h2>

              <div className="up-body">
                <p>Thank you for selecting UPI payment!</p>
                <p>Our efky Store team will reach out within 24 hours to guide you through the payment process.</p>
                <p className="up-code-line">
                  Your Verification Code: <mark className="up-code">{UPI_VERIFICATION_CODE}</mark>
                </p>
                <p>
                  For added security, our team will include this code at the beginning of their message, helping you
                  verify that the communication is related to your order.
                </p>
                <p>You can now confirm your order with confidence.</p>
                <p className="up-thanks">Thank you for choosing FK Store!</p>
              </div>

              <a className="up-contact" href={waHref} target="_blank" rel="noopener noreferrer">
                <span className="up-wa" aria-hidden>
                  <IconWhatsApp size={16} />
                </span>
                <span>For more details, contact</span>
              </a>

              <button type="button" className="up-confirm" onClick={onConfirm} disabled={busy}>
                {busy ? <span className="spin up-spin" /> : null}
                {busy ? 'Placing your order…' : 'Confirm Your Order'}
              </button>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
