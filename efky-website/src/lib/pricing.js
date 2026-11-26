import { SERVICE_CHARGE, DELIVERY_CHARGE, GIFT_CODES } from './config'

const round2 = (n) => Math.round(n * 100) / 100

export const findGift = (code) => GIFT_CODES[String(code || '').trim().toLowerCase()] ?? null

// Breakdown shown on the Payment page and stored with every order.
//   amount     = list price of the products                (Amount)
//   offerPrice = price after offers                        (Offer Price)
//   discount   = gift card % taken off (offer + charges)   (Gift Card Discount)
//   total      = offerPrice + service + delivery - discount (Total Amount)
export function computeTotals(items, giftCode) {
  const amount = round2(items.reduce((s, i) => s + (i.mrp ?? i.price) * i.qty, 0))
  const offerPrice = round2(items.reduce((s, i) => s + i.price * i.qty, 0))
  const serviceCharge = SERVICE_CHARGE
  const deliveryCharge = DELIVERY_CHARGE
  const beforeDiscount = round2(offerPrice + serviceCharge + deliveryCharge)
  const gift = findGift(giftCode)
  const discount = gift ? round2((beforeDiscount * gift.percent) / 100) : 0
  const total = round2(beforeDiscount - discount)
  return {
    amount,
    offerPrice,
    serviceCharge,
    deliveryCharge,
    beforeDiscount,
    giftCode: gift ? gift.code : null,
    giftPercent: gift ? gift.percent : 0,
    discount,
    total,
  }
}

export const countUnits = (items) => items.reduce((s, i) => s + i.qty, 0)
