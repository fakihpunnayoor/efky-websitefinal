import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useRouter } from '../lib/router'
import { useUI } from '../context/UIContext'
import { useAuth } from '../context/AuthContext'
import { useGuard } from '../lib/useGuard'

// Same four links as the Home page. Offer Zone & Support pages come later.
const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'Offer Zone', to: '#offer-zone' },
  { label: 'Support', to: '#support' },
]

const CartIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M6 8h12l-1 12H7L6 8Z" strokeLinejoin="round" />
    <path d="M9 8a3 3 0 0 1 6 0" strokeLinecap="round" />
  </svg>
)

const AccountIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <circle cx="12" cy="8" r="3.6" />
    <path d="M4.5 20c.9-3.6 3.9-5.6 7.5-5.6s6.6 2 7.5 5.6" strokeLinecap="round" />
  </svg>
)

const OrdersIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M12 3 4 7v10l8 4 8-4V7l-8-4Z" strokeLinejoin="round" />
    <path d="m4 7 8 4 8-4M12 11v10" strokeLinejoin="round" />
  </svg>
)

const HeartIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path
      d="M12 20.2s-7.5-4.5-7.5-10.1A4.3 4.3 0 0 1 12 7.5a4.3 4.3 0 0 1 7.5 2.6c0 5.6-7.5 10.1-7.5 10.1Z"
      strokeLinejoin="round"
    />
  </svg>
)

export default function SiteNav() {
  const { path } = useRouter()
  const { cartCount } = useUI()
  const { profile } = useAuth()
  const guard = useGuard() // signed out -> asks to sign in first
  const [menuOpen, setMenuOpen] = useState(false)

  const isActive = (to) => to === path

  return (
    <motion.header
      initial={{ y: -64, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="pp-nav"
    >
      {/* logo */}
      <Link to="/" className="pp-nav-logo" aria-label="EFKY — home">
        <img src="/images/efky-icon.png" alt="EFKY" />
      </Link>

      {/* links — tablet / desktop */}
      <nav className="pp-nav-links" aria-label="Main">
        {NAV_LINKS.map((l) => (
          <Link
            key={l.label}
            to={l.to}
            className={`pp-nav-link${isActive(l.to) ? ' is-active' : ''}`}
            aria-current={isActive(l.to) ? 'page' : undefined}
          >
            {l.label}
          </Link>
        ))}
      </nav>

      {/* right icons: Cart, Account, Wishlist */}
      <div className="pp-nav-icons">
        <button onClick={() => guard({ type: 'openOrders' })} aria-label="Orders" className="pp-icon-btn pp-orders-btn">
          <OrdersIcon />
          <span className="pp-orders-label">Orders</span>
        </button>
        <button onClick={() => guard({ type: 'openCart' })} aria-label="Cart" className="pp-icon-btn pp-icon-btn--cart">
          <CartIcon />
          {cartCount > 0 && <span className="pp-icon-count">{cartCount}</span>}
        </button>
        <button
          onClick={() => guard({ type: 'openAccount' })}
          aria-label={profile ? 'Account' : 'Sign in'}
          title={profile ? 'Account' : 'Sign in'}
          className={`pp-icon-btn${profile ? ' pp-icon-btn--user' : ''}`}
        >
          {profile ? (
            profile.avatar ? (
              <img className="pp-avatar" src={profile.avatar} alt="" referrerPolicy="no-referrer" />
            ) : (
              <span className="pp-avatar-initial">{profile.initial || <AccountIcon />}</span>
            )
          ) : (
            <AccountIcon />
          )}
        </button>
        <a href="#wishlist" aria-label="Wishlist" className="pp-icon-btn">
          <HeartIcon />
        </a>

        {/* mobile hamburger */}
        <button
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          className="pp-icon-btn pp-burger"
        >
          <span className="pp-burger-lines">
            <span className={menuOpen ? 'is-open' : ''} />
            <span className={menuOpen ? 'is-open' : ''} />
            <span className={menuOpen ? 'is-open' : ''} />
          </span>
        </button>
      </div>

      {/* mobile dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="pp-menu"
          >
            {NAV_LINKS.map((l) => (
              <Link key={l.label} to={l.to} onClick={() => setMenuOpen(false)} className="pp-menu-link">
                {l.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
