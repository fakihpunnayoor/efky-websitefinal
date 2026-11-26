import { useCallback, useEffect, useState } from 'react'
import { useUI } from '../../context/UIContext'
import { useCheckout } from '../../context/CheckoutContext'
import { api } from '../../lib/api'

// All the logic behind the orders list + order details, shared by the My Orders drawer
// and the "Your Orders" page.
export default function useOrdersView(active, focusOrderId = null) {
  const { toast } = useUI()
  const { addresses, saveAddress } = useCheckout()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedId, setSelectedId] = useState(null)

  const [changing, setChanging] = useState(false)
  const [pickId, setPickId] = useState(null)
  const [newAddress, setNewAddress] = useState(false)
  const [updating, setUpdating] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const list = await api.listOrders()
      setOrders(list)
      return list
    } catch (e) {
      setError(e.message || 'Could not load your orders.')
      return []
    } finally {
      setLoading(false)
    }
  }, [])

  // every time it opens: fetch the latest orders (so a brand-new order is there immediately)
  useEffect(() => {
    if (!active) return
    setChanging(false)
    setNewAddress(false)
    setSelectedId(focusOrderId)
    load()
  }, [active, focusOrderId, load])

  const order = orders.find((o) => o.id === selectedId) ?? null
  const locked = Boolean(order && (order.status === 'shipped' || order.status === 'delivered'))

  const startChange = () => {
    setPickId(order.address?.id ?? null)
    setNewAddress(false)
    setChanging((v) => !v)
  }

  const applyAddress = async () => {
    const chosen = addresses.find((a) => a.id === pickId)
    if (!chosen) return
    setUpdating(true)
    try {
      const updated = await api.updateOrderAddress(order.id, chosen)
      setOrders((list) => list.map((o) => (o.id === updated.id ? updated : o)))
      setChanging(false)
      toast('Delivery address updated')
    } catch (e) {
      toast(e.message || 'Could not update the address', 'info')
    } finally {
      setUpdating(false)
    }
  }

  const saveNew = async (form) => {
    const saved = await saveAddress(form)
    setPickId(saved.id)
    setNewAddress(false)
  }

  return {
    orders, loading, error, load,
    selectedId, setSelectedId, order, locked,
    addresses,
    changing, setChanging, startChange,
    pickId, setPickId,
    newAddress, setNewAddress, saveNew,
    updating, applyAddress,
  }
}
