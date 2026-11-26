import { AnimatePresence, motion } from 'framer-motion'
import OrdersBody from './OrdersBody'
import useOrdersView from './useOrdersView'
import { IconBack } from '../checkout/icons'
import { useUI } from '../../context/UIContext'

// "My Orders" — same container style as the cart drawer
export default function OrdersDrawer() {
  const { ordersOpen, closeOrders, focusOrderId } = useUI()
  const view = useOrdersView(ordersOpen, focusOrderId)
  const { order, orders, setSelectedId } = view

  return (
    <AnimatePresence>
      {ordersOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeOrders}
            className="pp-cart-backdrop"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="pp-cart"
            role="dialog"
            aria-label="My Orders"
          >
            <div className="pp-cart-head">
              {order ? (
                <button type="button" className="od-back" onClick={() => setSelectedId(null)}>
                  <IconBack />
                  <span>My Orders</span>
                </button>
              ) : (
                <h2 className="pp-cart-title">
                  My Orders
                  {orders.length > 0 && <span className="pp-cart-badge">{orders.length}</span>}
                </h2>
              )}
              <button onClick={closeOrders} className="pp-cart-close" aria-label="Close orders">
                ✕
              </button>
            </div>

            <div className="pp-cart-items od-scroll" data-lenis-prevent>
              <OrdersBody view={view} />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
