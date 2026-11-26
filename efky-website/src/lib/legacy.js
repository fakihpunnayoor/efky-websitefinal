// Earlier versions kept the cart / addresses / orders in the browser itself (shared by anyone
// using that browser). Accounts replace that, so remove those leftovers: nothing from a previous
// visitor can ever show up for the next person.
export function purgeLegacyStorage() {
  try {
    ;['efky.cart.v1', 'efky.addresses', 'efky.orders', 'efky.clientId'].forEach((k) => localStorage.removeItem(k))
    sessionStorage.removeItem('efky.checkout.v1')
  } catch {
    /* ignore */
  }
}

// pages that need an account
export const isProtectedPath = (p) => p.startsWith('/checkout') || p.startsWith('/order')
