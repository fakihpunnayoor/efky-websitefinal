import { motion } from 'framer-motion'
import CheckoutShell from '../components/checkout/CheckoutShell'
import { IconArrow } from '../components/checkout/icons'
import { useCheckout } from '../context/CheckoutContext'
import { Link, useRouter } from '../lib/router'
import { countUnits } from '../lib/pricing'
import { money } from '../lib/config'

// Step 1 — Selected Items
export default function Checkout() {
  const { items, itemsReady, totals, mode, setItemQty, removeItem } = useCheckout()
  const { navigate } = useRouter()
  const units = countUnits(items)

  return (
    <CheckoutShell title="Selected Items" step={1}>
      <header className="ck-head">
        <div>
          <p className="ck-eyebrow">{mode === 'buynow' ? 'Buying now' : 'From your cart'}</p>
          <h1 className="ck-title">Selected Items</h1>
        </div>
        {items.length > 0 && (
          <p className="ck-count">
            {units} {units === 1 ? 'item' : 'items'}
          </p>
        )}
      </header>

      {!itemsReady ? (
        <p className="ck-note">Loading your items…</p>
      ) : items.length === 0 ? (
        <div className="ck-empty">
          <span className="ck-empty-icon" aria-hidden>🧃</span>
          <p className="ck-empty-title">Nothing selected yet</p>
          <p className="ck-empty-text">Pick a flavor from the lineup and it will show up here.</p>
          <Link to="/products" className="ck-link-btn">
            Browse products
          </Link>
        </div>
      ) : (
        <>
          <ul className="ck-items">
            {items.map((item, i) => (
              <motion.li
                key={item.id}
                className="ck-item"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="ck-item-thumb" style={{ background: item.bg }}>
                  <img src={item.image} alt={item.name} />
                </div>

                <div className="ck-item-info">
                  <span className="ck-item-name">{item.name}</span>
                  <span className="ck-item-meta">{item.size} ml</span>
                  <span className="ck-item-pid">Product ID: {item.productId}</span>
                  <button type="button" className="ck-item-remove" onClick={() => removeItem(item.id)}>
                    Remove
                  </button>
                </div>

                <div className="ck-item-side">
                  <span className="ck-item-price">{money(item.price * item.qty)}</span>
                  <div className="ck-qty" role="group" aria-label={`Quantity of ${item.name}`}>
                    <button type="button" onClick={() => setItemQty(item.id, item.qty - 1)} aria-label="Decrease quantity">
                      −
                    </button>
                    <span>{item.qty}</span>
                    <button type="button" onClick={() => setItemQty(item.id, item.qty + 1)} aria-label="Increase quantity">
                      +
                    </button>
                  </div>
                </div>
              </motion.li>
            ))}
          </ul>

          <div className="ck-summary">
            <span>
              Subtotal · {units} {units === 1 ? 'item' : 'items'}
            </span>
            <strong>{money(totals.offerPrice)}</strong>
          </div>

          <button type="button" className="ck-continue" onClick={() => navigate('/checkout/address')}>
            Continue
            <IconArrow />
          </button>
        </>
      )}
    </CheckoutShell>
  )
}
