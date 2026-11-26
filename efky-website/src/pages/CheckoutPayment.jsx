import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import CheckoutShell from '../components/checkout/CheckoutShell'
import AddressCard from '../components/checkout/AddressCard'
import UpiModal from '../components/checkout/UpiModal'
import {
  IconCalendar,
  IconCard,
  IconCash,
  IconChevron,
  IconClock,
  IconRefresh,
  IconTag,
  IconUpi,
  IconWhatsApp,
} from '../components/checkout/icons'
import { useCheckout } from '../context/CheckoutContext'
import { useUI } from '../context/UIContext'
import { Link, useRouter } from '../lib/router'
import { money } from '../lib/config'
import { isValidAddress } from '../lib/address'
import { orderMessage, waLink } from '../lib/whatsapp'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// Not available yet — shown in red, can't be clicked
const UNAVAILABLE = [
  { key: 'card', title: 'Credit Card / Debit Card', Icon: IconCard },
  { key: 'emi', title: 'EMI', Icon: IconCalendar },
  { key: 'later', title: 'Pay Later', Icon: IconClock },
]

// Step 3 — Payment
export default function CheckoutPayment() {
  const { items, itemsReady, totals, selectedAddress, giftCode, applyGift, removeGift, beginOrder, placePending, finishOrder } =
    useCheckout()
  const { toast } = useUI()
  const { navigate } = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(null) // 'cod' | 'whatsapp' | 'upi' | null
  const [error, setError] = useState('')
  const [upiOrder, setUpiOrder] = useState(null) // the order shown in the UPI pop-up
  const [giftInput, setGiftInput] = useState('')
  const [giftError, setGiftError] = useState('')

  const addressOk = isValidAddress(selectedAddress)

  // nothing to pay for -> back to step 1
  useEffect(() => {
    if (busy || !itemsReady) return
    if (items.length === 0) navigate('/checkout', { replace: true })
  }, [itemsReady, items.length, busy, navigate])

  // ---- gift card
  const submitGift = (e) => {
    e.preventDefault()
    const result = applyGift(giftInput)
    if (!result.ok) return setGiftError('That gift card code is not valid.')
    setGiftError('')
    setGiftInput('')
  }

  // ---- Cash on Delivery -> green spinning button -> Order page (which saves the order)
  const payCod = async () => {
    if (busy || !addressOk) return
    setError('')
    setBusy('cod')
    const pending = beginOrder('cod')
    await sleep(900)
    navigate(`/order/${pending.id}`)
  }

  // ---- UPI Payment -> pop-up; "Confirm Your Order" inside it places the order
  const openUpi = () => {
    if (busy || !addressOk) return
    setError('')
    setUpiOrder(beginOrder('upi'))
  }
  const confirmUpi = async () => {
    if (!upiOrder || busy) return
    setBusy('upi')
    await sleep(700)
    navigate(`/order/${upiOrder.id}`)
  }

  // ---- Order via WhatsApp -> saves the order, opens a pre-filled WhatsApp message
  const payWhatsApp = async () => {
    if (busy || !addressOk) return
    setError('')
    setBusy('whatsapp')
    const win = window.open('', '_blank') // opened inside the click so browsers allow it
    const pending = beginOrder('whatsapp')
    try {
      await placePending(pending)
      const url = waLink(orderMessage(pending))
      if (win) win.location.href = url
      toast(`Order ${pending.id} created — send the WhatsApp message to confirm`)
      finishOrder(pending)
      navigate(`/order/${pending.id}`)
    } catch (e) {
      win?.close()
      setError(e.message || 'Could not create your order. Please try again.')
      setBusy(null)
    }
  }

  const rows = [
    { label: 'Amount', value: totals.amount },
    { label: 'Offer Price', value: totals.offerPrice },
    { label: 'Service Charge', value: totals.serviceCharge },
    { label: 'Delivery Charge', value: totals.deliveryCharge },
    ...(totals.discount > 0
      ? [{ label: `Gift Card Discount (${totals.giftPercent}%)`, value: -totals.discount, gift: true }]
      : []),
  ]

  if (!itemsReady) {
    return (
      <CheckoutShell title="Payment" step={3}>
        <p className="ck-note">Loading your order…</p>
      </CheckoutShell>
    )
  }

  return (
    <CheckoutShell title="Payment" step={3}>
      <header className="ck-head">
        <div>
          <p className="ck-eyebrow">Almost there</p>
          <h1 className="ck-title">Payment</h1>
        </div>
      </header>

      {/* Total Amount + expandable breakdown */}
      <section className="pay-total">
        <button
          type="button"
          className="pay-total-toggle"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="pay-breakdown"
        >
          Total Amount
          <span className={`pay-chevron${open ? ' is-open' : ''}`}>
            <IconChevron />
          </span>
        </button>
        <p className="pay-total-amount" aria-label={`Total ${money(totals.total)}`}>
          {totals.discount > 0 && <s className="pay-total-was">{money(totals.beforeDiscount)}</s>}
          {money(totals.total)}
        </p>

        <AnimatePresence initial={false}>
          {open && (
            <motion.ul
              id="pay-breakdown"
              className="pay-breakdown"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              {rows.map((r) => (
                <li key={r.label} className={r.gift ? 'pay-breakdown-gift' : undefined}>
                  <span>{r.label}</span>
                  <span>{r.value < 0 ? `− ${money(-r.value)}` : money(r.value)}</span>
                </li>
              ))}
              <li className="pay-breakdown-total">
                <span>Total Amount</span>
                <span>{money(totals.total)}</span>
              </li>
            </motion.ul>
          )}
        </AnimatePresence>
      </section>

      {/* Gift card */}
      <section className="gift" aria-label="Gift Card">
        <label className="gift-label" htmlFor="gift-input">
          <IconTag /> Gift Card
        </label>
        {giftCode ? (
          <div className="gift-applied">
            <span className="gift-chip">
              {giftCode} · {totals.giftPercent}% off
            </span>
            <button type="button" className="ck-inline-btn" onClick={removeGift}>
              Remove
            </button>
          </div>
        ) : (
          <form className="gift-form" onSubmit={submitGift} noValidate>
            <input
              id="gift-input"
              className="adr-input gift-input"
              placeholder="Enter gift card code"
              value={giftInput}
              onChange={(e) => {
                setGiftInput(e.target.value)
                setGiftError('')
              }}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck="false"
            />
            <button type="submit" className="gift-apply" disabled={!giftInput.trim()}>
              Apply
            </button>
          </form>
        )}
        {giftError && (
          <p className="gift-error" role="alert">
            {giftError}
          </p>
        )}
        {totals.discount > 0 && (
          <p className="gift-saving" data-testid="gift-saving">
            Gift card applied — {totals.giftPercent}% off:{' '}
            <s>{money(totals.beforeDiscount)}</s> <b>{money(totals.total)}</b> · You save {money(totals.discount)}
          </p>
        )}
      </section>

      {/* can't pay without somewhere to deliver */}
      {!addressOk && (
        <div className="pay-addr-warn" role="alert">
          <span>Please enter a valid delivery address to place your order.</span>
          <Link to="/checkout/address" className="pay-addr-link">
            Enter address →
          </Link>
        </div>
      )}

      {/* payment options, in this order */}
      <div className="pay-options">
        <button
          type="button"
          className={`pay-opt pay-opt--cod${busy === 'cod' ? ' is-loading' : ''}`}
          onClick={payCod}
          disabled={Boolean(busy) || !addressOk}
        >
          <span className="pay-opt-icon">{busy === 'cod' ? <span className="spin"><IconRefresh /></span> : <IconCash />}</span>
          <span className="pay-opt-text">
            <span className="pay-opt-title">Cash on Delivery</span>
            <span className="pay-opt-sub">{busy === 'cod' ? 'Placing your order…' : 'Pay when your order arrives'}</span>
          </span>
        </button>

        <button type="button" className="pay-opt pay-opt--wa" onClick={payWhatsApp} disabled={Boolean(busy) || !addressOk}>
          <span className="pay-opt-icon pay-opt-icon--wa">
            <IconWhatsApp />
          </span>
          <span className="pay-opt-text">
            <span className="pay-opt-title">Order via WhatsApp</span>
            <span className="pay-opt-sub">{busy === 'whatsapp' ? 'Creating your order…' : 'Send your order to us on WhatsApp'}</span>
          </span>
        </button>

        <button type="button" className="pay-opt pay-opt--upi-go" onClick={openUpi} disabled={Boolean(busy) || !addressOk}>
          <span className="pay-opt-icon">
            <IconUpi />
          </span>
          <span className="pay-opt-text">
            <span className="pay-opt-title">UPI Payment</span>
            <span className="pay-opt-sub">Our team will guide you through the payment</span>
          </span>
        </button>

        {UNAVAILABLE.map(({ key, title, Icon }) => (
          <button key={key} type="button" className="pay-opt pay-opt--upi" disabled aria-disabled="true" data-option={key}>
            <span className="pay-opt-icon">
              <Icon />
            </span>
            <span className="pay-opt-text">
              <span className="pay-opt-title">{title}</span>
              <span className="pay-opt-sub">Currently Unavailable</span>
            </span>
          </button>
        ))}
      </div>

      {error && <p className="ck-note ck-note--error">{error}</p>}

      {/* where it's going */}
      {addressOk && (
        <section className="pay-ship">
          <div className="pay-ship-head">
            <h2 className="pay-ship-title">Delivering to</h2>
            <Link to="/checkout/address" className="ck-inline-btn">
              Change
            </Link>
          </div>
          <AddressCard address={selectedAddress} selected={false} interactive={false} />
        </section>
      )}

      <UpiModal order={upiOrder} busy={busy === 'upi'} onConfirm={confirmUpi} onClose={() => setUpiOrder(null)} />
    </CheckoutShell>
  )
}
