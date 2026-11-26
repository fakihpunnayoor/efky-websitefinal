import CheckoutShell from '../components/checkout/CheckoutShell'
import OrdersBody from '../components/orders/OrdersBody'
import useOrdersView from '../components/orders/useOrdersView'
import { IconBack } from '../components/checkout/icons'
import { Link } from '../lib/router'

// /orders — "Your Orders" (where a freshly placed order lands)
export default function Orders() {
  const view = useOrdersView(true)
  const { order, setSelectedId } = view

  return (
    <CheckoutShell title="Your Orders">
      <header className="ck-head">
        <div>
          {order ? (
            <button type="button" className="od-back od-back--page" onClick={() => setSelectedId(null)}>
              <IconBack />
              <span>All orders</span>
            </button>
          ) : (
            <p className="ck-eyebrow">Your account</p>
          )}
          <h1 className="ck-title">{order ? 'Order details' : 'Your Orders'}</h1>
        </div>
        {!order && (
          <Link to="/products" className="ck-count">
            Keep shopping
          </Link>
        )}
      </header>
      <div className="od-page">
        <OrdersBody view={view} />
      </div>
    </CheckoutShell>
  )
}
