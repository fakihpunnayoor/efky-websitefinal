import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { useUI } from '../../context/UIContext'
import { useCheckout } from '../../context/CheckoutContext'
import { api } from '../../lib/api'
import { updateDisplayName } from '../../lib/auth'
import { IconCheck, IconPencil, IconUser } from '../checkout/icons'

const joined = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'

const Verified = () => (
  <span className="ac-verified">
    <IconCheck size={11} /> Verified
  </span>
)

// "Account" — same container as the cart / orders drawers. Identical layout for every account.
export default function AccountDrawer() {
  const { accountOpen, closeAccount, openOrders, toast } = useUI()
  const { profile, signOut } = useAuth()
  const { addresses } = useCheckout()
  const [orderCount, setOrderCount] = useState(null)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)

  useEffect(() => {
    if (!accountOpen) return
    setEditing(false)
    setConfirmLogout(false)
    api.listOrders().then((l) => setOrderCount(l.length)).catch(() => setOrderCount(null))
  }, [accountOpen])

  if (!profile) return null

  const saveName = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    try {
      await updateDisplayName(name.trim())
      setEditing(false)
      toast('Name updated')
    } catch (err) {
      toast(err.message || 'Could not update your name', 'info')
    } finally {
      setSaving(false)
    }
  }

  const logout = async () => {
    // a guest account only exists on this device: make sure they know before it is gone
    if (profile.isGuest && !confirmLogout) {
      setConfirmLogout(true)
      return
    }
    setSigningOut(true)
    await signOut()
  }

  const rows = [
    {
      label: 'Name',
      value: profile.name || <span className="ac-muted">Not added</span>,
      action: (
        <button
          type="button"
          className="adr-edit"
          onClick={() => {
            setName(profile.name)
            setEditing(true)
          }}
        >
          <IconPencil />
          {profile.name ? 'Edit' : 'Add'}
        </button>
      ),
    },
    {
      label: 'Email',
      value: profile.email || <span className="ac-muted">Not added</span>,
      action: profile.email && profile.emailVerified ? <Verified /> : null,
    },
    { label: 'Signed in with', value: profile.providerLabel },
    { label: 'Member since', value: joined(profile.createdAt) },
    { label: 'Account ID', value: <span className="ac-id">{profile.id.slice(0, 8).toUpperCase()}</span> },
  ]

  return (
    <AnimatePresence>
      {accountOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAccount}
            className="pp-cart-backdrop"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="pp-cart"
            role="dialog"
            aria-label="Account"
          >
            <div className="pp-cart-head">
              <h2 className="pp-cart-title">Account</h2>
              <button onClick={closeAccount} className="pp-cart-close" aria-label="Close account">
                ✕
              </button>
            </div>

            <div className="pp-cart-items" data-lenis-prevent>
              <div className="ac-hero">
                {profile.avatar ? (
                  <img className="ac-avatar" src={profile.avatar} alt="" referrerPolicy="no-referrer" />
                ) : (
                  <span className="ac-avatar ac-avatar--initial">{profile.initial || <IconUser size={28} />}</span>
                )}
                <div className="ac-hero-text">
                  <p className="ac-hero-name">{profile.name || profile.email || 'Guest'}</p>
                  <p className="ac-hero-sub">{profile.providerLabel} account</p>
                </div>
              </div>

              <div className="ac-stats">
                <button
                  type="button"
                  className="ac-stat"
                  onClick={() => {
                    closeAccount()
                    openOrders()
                  }}
                >
                  <strong>{orderCount ?? '–'}</strong>
                  <span>Orders</span>
                </button>
                <div className="ac-stat">
                  <strong>{addresses.length}</strong>
                  <span>Saved addresses</span>
                </div>
              </div>

              <p className="od-section">Account details</p>
              <ul className="ac-list">
                {rows.map((r) => (
                  <li key={r.label} className="ac-row">
                    <div className="ac-row-main">
                      <span className="ac-label">{r.label}</span>
                      {editing && r.label === 'Name' ? (
                        <form className="ac-edit" onSubmit={saveName}>
                          <input
                            className="adr-input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your name"
                            maxLength={60}
                            autoFocus
                            aria-label="Your name"
                          />
                          <button type="submit" className="od-btn od-btn--primary" disabled={saving || !name.trim()}>
                            {saving ? 'Saving…' : 'Save'}
                          </button>
                          <button type="button" className="od-btn" onClick={() => setEditing(false)}>
                            Cancel
                          </button>
                        </form>
                      ) : (
                        <span className="ac-value">{r.value}</span>
                      )}
                    </div>
                    {!(editing && r.label === 'Name') && r.action}
                  </li>
                ))}
              </ul>

              {confirmLogout && (
                <p className="ac-warn" role="alert">
                  Guest accounts only exist on this device. If you log out, your cart and orders can&apos;t be recovered.
                </p>
              )}
              <div className={confirmLogout ? 'ac-logout-row' : undefined}>
                {confirmLogout && (
                  <button type="button" className="ac-stay" onClick={() => setConfirmLogout(false)}>
                    Stay signed in
                  </button>
                )}
                <button type="button" className="ac-logout" onClick={logout} disabled={signingOut}>
                  {signingOut ? 'Signing out…' : confirmLogout ? 'Log out anyway' : 'Log out'}
                </button>
              </div>
              <p className="ac-note">
                {profile.isGuest
                  ? 'You are using EFKY as a guest. Your cart and orders stay on this device.'
                  : 'Logging out hides your cart and orders on this device. They are waiting for you when you sign in again.'}
              </p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
