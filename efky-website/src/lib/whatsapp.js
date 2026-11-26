import { WHATSAPP_NUMBER, money } from './config'

export const waLink = (text) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`

// "Order via WhatsApp": says (in English) that the shopper wants to place this order
export function orderMessage(order) {
  const lines = [
    'Hi, I would like to place an order.',
    '',
    `Order ID: ${order.id}`,
    '',
    'Items:',
    ...order.items.map((i) => `- ${i.name} (${i.size} ml) x ${i.qty} = ${money(i.price * i.qty)}`),
    '',
    `Total: ${money(order.totals?.total ?? order.total)}`,
  ]
  const a = order.address
  if (a) {
    lines.push(
      '',
      'Delivery address:',
      `${a.name}${a.phone ? ` (${a.phone})` : ''}`,
      `${a.house}, ${a.area}`,
      `${a.city}, ${a.state} - ${a.pincode}`,
      ...(a.landmark ? [`Landmark: ${a.landmark}`] : []),
    )
  }
  lines.push('', 'Please confirm my order. Thank you!')
  return lines.join('\n')
}

// "Help through WhatsApp" on an order
export const helpMessage = (orderId) => `Hi, I need assistance with my order (Order ID: ${orderId}).`

// UPI pop-up -> "For more details, contact": sent to the store with the Product ID(s) and Order ID
export const upiHelpMessage = (orderId, items) =>
  `Hi efky Store! 👋 I need assistance with my UPI payment.\nProduct ID: ${items.map((i) => i.productId).join(', ')}\nOrder ID: ${orderId}`
