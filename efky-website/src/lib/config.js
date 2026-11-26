// ---- Store-wide settings (change here, applies everywhere) ----
export const CURRENCY = '$' // e.g. '₹' for rupees
export const WHATSAPP_NUMBER = '919645289078' // +91 96452 89078, digits only (used in wa.me links)
export const SERVICE_CHARGE = 0
export const DELIVERY_CHARGE = 0
export const MIN_BUFFER_MS = 2600 // "Confirming Order" screen shows for at least this long

export const money = (n) => `${CURRENCY}${Number(n || 0).toFixed(2)}`

// Human-readable payment category saved with every order (the "payment mode" column)
export const PAYMENT_MODE = { cod: 'Cash on Delivery', upi: 'UPI', whatsapp: 'WhatsApp' }

// ---- Gift cards.  Type the code on the Payment page -> that % comes off the total.
//   key   = the code in lower case (people may type it in any case)
//   code  = how it is shown;   percent = discount.
// To add a code, add one line.  (If you raise a percentage above 15, also raise the
// matching limit in supabase/schema.sql — it is there to stop tampered discounts.)
export const GIFT_CODES = {
  'validoffer@15': { code: 'Validoffer@15', percent: 15 },
  'validoffer-10': { code: 'Validoffer-10', percent: 15 },
}

// ---- UPI pop-up
export const UPI_VERIFICATION_CODE = 'PAS4'

// ---- after an order is placed, wait this long, then open "Your Orders"
export const ORDERS_REDIRECT_MS = 5500
