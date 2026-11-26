import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import CheckoutShell from '../components/checkout/CheckoutShell'
import AddressForm from '../components/checkout/AddressForm'
import AddressCard from '../components/checkout/AddressCard'
import { IconArrow, IconPlus } from '../components/checkout/icons'
import { useCheckout } from '../context/CheckoutContext'
import { useRouter } from '../lib/router'

// Step 2 — Address
export default function CheckoutAddress() {
  const { items, itemsReady, addresses, addressesLoading, addressesError, reloadAddresses, saveAddress, selectAddress, selectedAddress } =
    useCheckout()
  const { navigate } = useRouter()
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)

  // nothing to pay for -> back to step 1
  useEffect(() => {
    if (itemsReady && items.length === 0) navigate('/checkout', { replace: true })
  }, [itemsReady, items.length, navigate])

  const handleSave = async (form) => {
    await saveAddress(form) // also selects it
    setAdding(false)
    setEditingId(null)
  }

  const formOpen = adding || editingId !== null

  return (
    <CheckoutShell title="Delivery Address" step={2}>
      <header className="ck-head">
        <div>
          <p className="ck-eyebrow">Where should we deliver?</p>
          <h1 className="ck-title">Delivery Address</h1>
        </div>
        <button
          type="button"
          className="adr-add"
          onClick={() => {
            setEditingId(null)
            setAdding(true)
          }}
          disabled={adding}
          aria-label="Add new address"
          title="Add new address"
        >
          <IconPlus />
        </button>
      </header>

      <AnimatePresence initial={false}>
        {adding && (
          <motion.div
            key="new"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="adr-form-wrap"
          >
            <AddressForm onCancel={() => setAdding(false)} onSave={handleSave} />
          </motion.div>
        )}
      </AnimatePresence>

      {addressesLoading ? (
        <p className="ck-note">Loading your saved addresses…</p>
      ) : addressesError ? (
        <div className="ck-note ck-note--error">
          {addressesError}{' '}
          <button type="button" className="ck-inline-btn" onClick={reloadAddresses}>
            Try again
          </button>
        </div>
      ) : addresses.length === 0 && !adding ? (
        <div className="ck-empty">
          <span className="ck-empty-icon" aria-hidden>📍</span>
          <p className="ck-empty-title">No saved addresses yet</p>
          <p className="ck-empty-text">Tap the + button to add where your order should go.</p>
        </div>
      ) : (
        <ul className="adr-list">
          {addresses.map((a) => (
            <li key={a.id}>
              {editingId === a.id ? (
                <AddressForm initial={a} onCancel={() => setEditingId(null)} onSave={handleSave} />
              ) : (
                <AddressCard
                  address={a}
                  selected={selectedAddress?.id === a.id}
                  onSelect={selectAddress}
                  onEdit={(addr) => {
                    setAdding(false)
                    setEditingId(addr.id)
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        className="ck-continue"
        disabled={!selectedAddress || formOpen}
        onClick={() => navigate('/checkout/payment')}
      >
        Continue
        <IconArrow />
      </button>
      {!selectedAddress && !formOpen && addresses.length > 0 && (
        <p className="ck-hint">Select an address above to continue.</p>
      )}
    </CheckoutShell>
  )
}
