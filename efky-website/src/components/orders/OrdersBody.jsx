import { AnimatePresence, motion } from 'framer-motion'
import AddressCard from '../checkout/AddressCard'
import AddressForm from '../checkout/AddressForm'
import { IconChevron, IconPlus, IconWhatsApp } from '../checkout/icons'
import { money } from '../../lib/config'
import { helpMessage, waLink } from '../../lib/whatsapp'

const STATUS = {
  pending: { label: 'Awaiting confirmation', tone: 'wait' },
  packing: { label: 'Packing', tone: 'pack' },
  shipped: { label: 'Shipped', tone: 'ship' },
  delivered: { label: 'Delivered', tone: 'done' },
}
const MODE = { cod: 'Cash on Delivery', upi: 'UPI', whatsapp: 'Order via WhatsApp' }
const TRACK = ['packing', 'shipped', 'delivered']

export const formatDate = (iso) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

const StatusBadge = ({ status }) => {
  const s = STATUS[status] ?? { label: status, tone: 'wait' }
  return <span className={`od-badge od-badge--${s.tone}`}>{s.label}</span>
}

function Tracker({ status }) {
  const at = TRACK.indexOf(status) // -1 while awaiting confirmation
  return (
    <ol className="od-track" aria-label="Shipping progress">
      {TRACK.map((step, i) => (
        <li key={step} className={`od-track-step${i <= at ? ' is-done' : ''}${i === at ? ' is-current' : ''}`}>
          <span className="od-track-dot" />
          <span className="od-track-label">{STATUS[step].label}</span>
        </li>
      ))}
    </ol>
  )
}

// The orders list and the order details (shared by the drawer and the Your Orders page)
export default function OrdersBody({ view }) {
  const {
    orders, loading, error, load, setSelectedId, order, locked, addresses,
    changing, setChanging, startChange, pickId, setPickId,
    newAddress, setNewAddress, saveNew, updating, applyAddress,
  } = view

  if (!order) {
    return (
      <>
        {loading && orders.length === 0 && <p className="od-note">Loading your orders…</p>}
        {error && (
          <p className="od-note od-note--error">
            {error}{' '}
            <button type="button" className="ck-inline-btn" onClick={load}>
              Try again
            </button>
          </p>
        )}
        {!loading && !error && orders.length === 0 && (
          <div className="pp-cart-empty">
            <span className="pp-cart-empty-icon">📦</span>
            <p>
              No orders yet.
              <br />
              Orders you place will show up here.
            </p>
          </div>
        )}
        <ul className="od-list">
          {orders.map((o) => (
            <li key={o.id}>
              <button type="button" className="od-card" onClick={() => setSelectedId(o.id)}>
                <span className="od-card-top">
                  <span className="od-card-id">{o.id}</span>
                  <StatusBadge status={o.status} />
                </span>
                <span className="od-card-mid">
                  <span className="od-thumbs">
                    {o.items.slice(0, 3).map((it, i) => (
                      <span key={`${it.productId}-${i}`} className="od-thumb" style={{ background: it.bg }}>
                        <img src={it.image} alt="" />
                      </span>
                    ))}
                  </span>
                  <span className="od-card-sum">
                    {o.items.reduce((s, i) => s + i.qty, 0)} item(s) · <strong>{money(o.total)}</strong>
                  </span>
                  <span className="od-card-go">
                    <IconChevron size={16} />
                  </span>
                </span>
                <span className="od-card-date">
                  {formatDate(o.createdAt)} · {MODE[o.paymentMethod] ?? o.paymentMethod}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </>
    )
  }

  return (
    <div className="od-detail">
      <div className="od-top">
        <ul className="od-facts">
          <li>
            <span className="od-fact-label">Order ID</span>
            <strong>{order.id}</strong>
          </li>
          <li>
            <span className="od-fact-label">Shipping status</span>
            <StatusBadge status={order.status} />
          </li>
          <li>
            <span className="od-fact-label">Payment / Delivery mode</span>
            <strong>{MODE[order.paymentMethod] ?? order.paymentMethod}</strong>
          </li>
        </ul>

        <div className="od-buttons">
          <button
            type="button"
            className="od-btn"
            onClick={startChange}
            disabled={locked}
            title={locked ? "The address can't be changed once an order has shipped" : undefined}
          >
            Change Address
          </button>
          <a className="od-btn od-btn--wa" href={waLink(helpMessage(order.id))} target="_blank" rel="noopener noreferrer">
            <IconWhatsApp size={16} />
            Help through WhatsApp
          </a>
        </div>
      </div>

      {order.status !== 'pending' && <Tracker status={order.status} />}

      <AnimatePresence initial={false}>
        {changing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="od-change"
          >
            <p className="od-section">Choose delivery address</p>
            <div className="od-change-list">
              {addresses.map((a) => (
                <AddressCard key={a.id} address={a} selected={pickId === a.id} onSelect={setPickId} />
              ))}
            </div>
            {newAddress ? (
              <AddressForm compact onCancel={() => setNewAddress(false)} onSave={saveNew} />
            ) : (
              <button type="button" className="od-add" onClick={() => setNewAddress(true)}>
                <IconPlus size={16} /> Add a new address
              </button>
            )}
            <div className="od-change-actions">
              <button type="button" className="od-btn" onClick={() => setChanging(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="od-btn od-btn--primary"
                onClick={applyAddress}
                disabled={!pickId || pickId === order.address?.id || updating}
              >
                {updating ? 'Updating…' : 'Update address'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="od-section">Delivery address</p>
      {order.address && <AddressCard address={order.address} selected={false} interactive={false} />}

      <p className="od-section">Items</p>
      <ul className="od-items">
        {order.items.map((it, i) => (
          <li key={`${it.productId}-${i}`} className="od-item">
            <span className="od-thumb od-thumb--lg" style={{ background: it.bg }}>
              <img src={it.image} alt={it.name} />
            </span>
            <span className="od-item-info">
              <span className="od-item-name">{it.name}</span>
              <span className="od-item-meta">
                {it.size} ml · Qty {it.qty}
              </span>
              <span className="od-item-pid">Product ID: {it.productId}</span>
            </span>
            <span className="od-item-price">{money(it.price * it.qty)}</span>
          </li>
        ))}
      </ul>

      {order.discount > 0 && (
        <div className="od-saving">
          <span>Gift card {order.giftCode}</span>
          <span>− {money(order.discount)}</span>
        </div>
      )}
      <div className="od-total">
        <span>Total</span>
        <strong>{money(order.total)}</strong>
      </div>
      <p className="od-date">Placed on {formatDate(order.createdAt)}</p>
    </div>
  )
}
