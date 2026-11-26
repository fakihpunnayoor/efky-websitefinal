import './App.css'
import './components/products/products.css'
import './components/checkout/checkout.css'
import './components/auth/auth.css'
import { Router, useRouter, matchRoute } from './lib/router'
import { AuthProvider, useAuth } from './context/AuthContext'
import { UIProvider } from './context/UIContext'
import { CheckoutProvider } from './context/CheckoutContext'
import { useRunPendingIntent } from './lib/useGuard'
import CartModal from './components/products/CartModal'
import ToastContainer from './components/products/Toast'
import OrdersDrawer from './components/orders/OrdersDrawer'
import AccountDrawer from './components/auth/AccountDrawer'
import AuthModal from './components/auth/AuthModal'
import AuthGate from './components/auth/AuthGate'
import Home from './pages/Home'
import Products from './pages/Products'
import Checkout from './pages/Checkout'
import CheckoutAddress from './pages/CheckoutAddress'
import CheckoutPayment from './pages/CheckoutPayment'
import OrderStatus from './pages/OrderStatus'
import Orders from './pages/Orders'

// Add new pages here: [path, component, options]
//   ":name" parts of a path become params
//   { auth: true } means the page needs a signed-in account
const ROUTES = [
  ['/', Home],
  ['/products', Products],
  ['/checkout', Checkout, { auth: true }],
  ['/checkout/address', CheckoutAddress, { auth: true }],
  ['/checkout/payment', CheckoutPayment, { auth: true }],
  ['/order/:id', OrderStatus, { auth: true }],
  ['/orders', Orders, { auth: true }],
]

function Pages() {
  const { path } = useRouter()
  const { status } = useAuth()
  const match = matchRoute(ROUTES, path)
  const Page = match?.component ?? Home
  if (match?.meta.auth && status !== 'signedIn') return <AuthGate />
  return <Page params={match?.params ?? {}} />
}

// Runs whatever the person was doing before they were asked to sign in (e.g. "Add to Cart")
function PendingIntent() {
  useRunPendingIntent()
  return null
}

/*
  Everything that belongs to an account (cart, addresses, in-progress checkout, open drawers…)
  lives inside this scope, which is re-created from scratch whenever the signed-in account
  changes — on sign-in, sign-out, or switching accounts. That is what guarantees one account's
  data can never be seen by another.
*/
function UserScope({ children }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  return (
    <UIProvider key={userId ?? 'guest'} userId={userId}>
      <CheckoutProvider userId={userId}>{children}</CheckoutProvider>
    </UIProvider>
  )
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <UserScope>
          <Pages />
          {/* drawers, sign-in box and toasts that can open on any page */}
          <div className="pp-layer">
            <PendingIntent />
            <CartModal />
            <OrdersDrawer />
            <AccountDrawer />
            <ToastContainer />
            <AuthModal />
          </div>
        </UserScope>
      </AuthProvider>
    </Router>
  )
}

export default App
