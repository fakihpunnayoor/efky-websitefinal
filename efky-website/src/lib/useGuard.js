import { useCallback, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useUI } from '../context/UIContext'
import { useCheckout } from '../context/CheckoutContext'
import { useRouter } from './router'

/*
  "Sign in first, then carry on."

  guard({ type: 'addToCart', item })   — add to the cart
  guard({ type: 'buyNow', item })      — Shop Now
  guard({ type: 'openCart' | 'openOrders' | 'openAccount' })
  guard({ type: 'navigate', to })

  Signed in  -> it just happens.
  Signed out -> the sign-in box opens; the action is remembered (even across the Google redirect)
                and runs automatically once the person has signed in.
*/

function useExecutor() {
  const { addToCart, openCart, openOrders, openAccount, toast } = useUI()
  const { startBuyNow } = useCheckout()
  const { navigate } = useRouter()

  return useCallback(
    (intent) => {
      switch (intent?.type) {
        case 'addToCart':
          addToCart(intent.item)
          toast(`${intent.item.name} added to cart!`)
          openCart()
          break
        case 'buyNow':
          startBuyNow(intent.item)
          break
        case 'openCart':
          openCart()
          break
        case 'openOrders':
          openOrders()
          break
        case 'openAccount':
          openAccount()
          break
        case 'navigate':
          navigate(intent.to)
          break
        default:
      }
    },
    [addToCart, openCart, openOrders, openAccount, toast, startBuyNow, navigate],
  )
}

export function useGuard() {
  const { status, openLogin } = useAuth()
  const run = useExecutor()
  return useCallback(
    (intent) => {
      if (status === 'signedIn') run(intent)
      else openLogin(intent)
    },
    [status, openLogin, run],
  )
}

// Mounted once per signed-in account: runs whatever the person was trying to do before signing in
export function useRunPendingIntent() {
  const { status, takeIntent } = useAuth()
  const run = useExecutor()
  useEffect(() => {
    if (status !== 'signedIn') return
    const intent = takeIntent()
    if (intent) run(intent)
    // only when the account becomes active
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])
}
