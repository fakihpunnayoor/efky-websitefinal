import { rest } from './supabase'
import { getUser } from './auth'
import { uuid } from './ids'
import { addressText } from './address'
import { PAYMENT_MODE } from './config'

/*
  All data lives in Supabase and belongs to ONE signed-in account.
  Row Level Security (supabase/schema.sql) guarantees that a request made with
  someone's token can never read or change another account's rows.

  Shapes used by the UI (camelCase):
    address: { id, name, phone, house, area, pincode, city, state, landmark }
    order:   { id, status, paymentMethod, items[], amount, offerPrice, serviceCharge,
               deliveryCharge, total, address, createdAt }
    cart:    [ { id, productId, name, size, qty, price, mrp, image, ... } ]
*/

const enc = encodeURIComponent

// ---------------------------------------------------------------- db row <-> ui object
const addressFromRow = (r) => ({
  id: r.id,
  name: r.name,
  phone: r.phone ?? '',
  house: r.house,
  area: r.area,
  pincode: r.pincode,
  city: r.city,
  state: r.state,
  landmark: r.landmark ?? '',
})

// user_id is never sent — the database fills it from the login token
const addressToRow = (a) => ({
  id: a.id,
  name: a.name,
  phone: a.phone || null,
  house: a.house,
  area: a.area,
  pincode: a.pincode,
  city: a.city,
  state: a.state,
  landmark: a.landmark || null,
})

const orderFromRow = (r) => ({
  id: r.id,
  status: r.status,
  paymentMethod: r.payment_method,
  items: r.items ?? [],
  amount: Number(r.amount),
  offerPrice: Number(r.offer_price),
  serviceCharge: Number(r.service_charge),
  deliveryCharge: Number(r.delivery_charge),
  discount: Number(r.discount_amount ?? 0),
  giftCode: r.gift_code ?? null,
  paymentMode: r.payment_mode ?? PAYMENT_MODE[r.payment_method],
  total: Number(r.total),
  address: r.address,
  createdAt: r.created_at,
})

// The first group of columns is the readable "sheet" you see in Supabase's Table Editor:
// phone number, address, product ID(s) and payment mode for every order.
const orderToRow = (o) => ({
  id: o.id,
  customer_name: o.address?.name ?? null,
  customer_phone: o.address?.phone ?? null,
  address_text: addressText(o.address),
  product_ids: o.items.map((i) => i.productId).join(', '),
  payment_mode: PAYMENT_MODE[o.paymentMethod],
  // the full details
  status: o.status,
  payment_method: o.paymentMethod,
  items: o.items,
  amount: o.amount,
  offer_price: o.offerPrice,
  service_charge: o.serviceCharge,
  delivery_charge: o.deliveryCharge,
  gift_code: o.giftCode ?? null,
  discount_amount: o.discount ?? 0,
  total: o.total,
  address: o.address,
})

export const api = {
  // ---- addresses
  async listAddresses() {
    const rows = await rest('addresses?select=*&order=created_at.asc')
    return rows.map(addressFromRow)
  },

  async saveAddress(address) {
    if (address.id) {
      const rows = await rest(`addresses?id=eq.${enc(address.id)}`, {
        method: 'PATCH',
        body: addressToRow(address),
        prefer: 'return=representation',
      })
      if (!rows[0]) throw new Error('Address not found')
      return addressFromRow(rows[0])
    }
    const rows = await rest('addresses', {
      method: 'POST',
      body: addressToRow({ ...address, id: uuid() }),
      prefer: 'return=representation',
    })
    return addressFromRow(rows[0])
  },

  // ---- orders
  async createOrder(order) {
    const rows = await rest('orders', {
      method: 'POST',
      body: orderToRow(order),
      prefer: 'return=representation',
    })
    return orderFromRow(rows[0])
  },

  async listOrders() {
    const rows = await rest('orders?select=*&order=created_at.desc')
    return rows.map(orderFromRow)
  },

  async getOrder(id) {
    const rows = await rest(`orders?select=*&id=eq.${enc(id)}`)
    return rows[0] ? orderFromRow(rows[0]) : null
  },

  async updateOrderAddress(id, address) {
    const rows = await rest(`orders?id=eq.${enc(id)}`, {
      method: 'PATCH',
      // keep the readable columns in step with the address
      body: {
        address,
        customer_name: address.name,
        customer_phone: address.phone || null,
        address_text: addressText(address),
      },
      prefer: 'return=representation',
    })
    if (!rows[0]) throw new Error('Order not found')
    return orderFromRow(rows[0])
  },

  // ---- cart (one row per account)
  async getCart() {
    const rows = await rest('carts?select=items&limit=1')
    return Array.isArray(rows?.[0]?.items) ? rows[0].items : []
  },

  async saveCart(items, { keepalive = false } = {}) {
    const user = getUser()
    if (!user) throw new Error('Not signed in')
    await rest('carts?on_conflict=user_id', {
      method: 'POST',
      body: { user_id: user.id, items, updated_at: new Date().toISOString() },
      prefer: 'resolution=merge-duplicates,return=minimal',
      keepalive,
    })
  },
}
