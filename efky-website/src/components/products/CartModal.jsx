import { AnimatePresence, motion } from 'framer-motion'
import { useUI } from '../../context/UIContext'
import { useCheckout } from '../../context/CheckoutContext'
import { canImage } from '../../lib/flavors'
import { money } from '../../lib/config'

export default function CartModal() {
  const { isCartOpen, closeCart, cartItems, removeFromCart, updateQty } = useUI()
  const { startCartCheckout } = useCheckout()
  const total = cartItems.reduce((s, c) => s + c.price * c.qty, 0)

  // Checkout -> Selected Items page (with everything that is in the cart)
  const handleCheckout = () => {
    closeCart()
    startCartCheckout()
  }

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="pp-cart-backdrop"
          />
          {/* panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="pp-cart"
          >
            {/* header */}
            <div className="pp-cart-head">
              <h2 className="pp-cart-title">
                Your Cart
                {cartItems.length > 0 && (
                  <span className="pp-cart-badge">{cartItems.reduce((s, c) => s + c.qty, 0)}</span>
                )}
              </h2>
              <button onClick={closeCart} className="pp-cart-close" aria-label="Close cart">
                ✕
              </button>
            </div>

            {/* items */}
            <div className="pp-cart-items" data-lenis-prevent>
              {cartItems.length === 0 ? (
                <div className="pp-cart-empty">
                  <span className="pp-cart-empty-icon">🧃</span>
                  <p>
                    Your cart is empty.
                    <br />
                    Add a flavor to get started.
                  </p>
                </div>
              ) : (
                <div className="pp-cart-list">
                  {cartItems.map((item) => (
                    <div key={item.id} className="pp-cart-item">
                      <div className="pp-cart-thumb">
                        <img src={item.image || canImage(item.flavorId)} alt={item.name} />
                      </div>
                      <div className="pp-cart-info">
                        <span className="pp-cart-name">{item.name}</span>
                        <span className="pp-cart-size">{item.size} ml</span>
                        <span className="pp-cart-pid">Product ID: {item.productId}</span>
                        <span className="pp-cart-price" style={{ color: item.accent }}>
                          {money(item.price * item.qty)}
                        </span>
                      </div>
                      <div className="pp-cart-qty">
                        <button onClick={() => updateQty(item.id, item.qty - 1)} aria-label="Decrease quantity">
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button onClick={() => updateQty(item.id, item.qty + 1)} aria-label="Increase quantity">
                          +
                        </button>
                      </div>
                      <button onClick={() => removeFromCart(item.id)} className="pp-cart-remove" aria-label="Remove item">
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* footer */}
            {cartItems.length > 0 && (
              <div className="pp-cart-foot">
                <div className="pp-cart-total">
                  <span>Total</span>
                  <span className="pp-cart-total-amount">{money(total)}</span>
                </div>
                <button onClick={handleCheckout} className="pp-checkout">
                  Checkout — {money(total)}
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
