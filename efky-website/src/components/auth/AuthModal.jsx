import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { signInAsGuest, signInWithGoogle } from '../../lib/auth'
import { IconClose, IconUser } from '../checkout/icons'

const GoogleG = () => (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
)

// Sign-in box: Google, or straight in as a guest (no form, no code)
export default function AuthModal() {
  const { loginOpen, closeLogin, loginNotice, isConfigured } = useAuth()
  const [busy, setBusy] = useState(null) // google | guest
  const [error, setError] = useState('')

  useEffect(() => {
    if (!loginOpen) return
    setBusy(null)
    setError(loginNotice || '')
  }, [loginOpen, loginNotice])

  useEffect(() => {
    if (!loginOpen) return
    const onKey = (e) => e.key === 'Escape' && closeLogin()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [loginOpen, closeLogin])

  const google = async () => {
    setError('')
    setBusy('google')
    try {
      await signInWithGoogle() // leaves the page for Google
    } catch (e) {
      setError(e.message)
      setBusy(null)
    }
  }

  const guest = async () => {
    setError('')
    setBusy('guest')
    try {
      await signInAsGuest()
      closeLogin({ keepIntent: true }) // in — whatever they were doing carries on
    } catch (e) {
      setError(e.message)
      setBusy(null)
    }
  }

  return (
    <AnimatePresence>
      {loginOpen && (
        <>
          <motion.div
            key="au-bg"
            className="au-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => closeLogin()}
          />
          <div className="au-wrap">
            <motion.div
              key="au-card"
              className="au-card"
              role="dialog"
              aria-modal="true"
              aria-label="Sign in"
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 28, scale: 0.96 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            >
              <button type="button" className="au-close" onClick={() => closeLogin()} aria-label="Close">
                <IconClose size={16} />
              </button>

              <img className="au-logo" src="/images/efky-icon.png" alt="EFKY" />
              <h2 className="au-title">Welcome to EFKY</h2>
              <p className="au-sub">Sign in to continue. Your cart, addresses and orders stay private to you.</p>

              {!isConfigured && (
                <p className="au-notice">
                  Sign-in isn&apos;t set up yet. The site owner needs to add the Supabase keys — see <b>SETUP.md</b>.
                </p>
              )}

              <button type="button" className="au-google" onClick={google} disabled={!isConfigured || Boolean(busy)}>
                {busy === 'google' ? <span className="spin au-spin-dark" /> : <GoogleG />}
                Continue with Google
              </button>

              <div className="au-or">
                <span>or</span>
              </div>

              <button type="button" className="au-guest" onClick={guest} disabled={!isConfigured || Boolean(busy)}>
                {busy === 'guest' ? <span className="spin au-spin-light" /> : <IconUser size={18} />}
                Continue as Guest
              </button>

              {error && (
                <p className="au-error" role="alert">
                  {error}
                </p>
              )}
              <p className="au-fine">As a guest, your cart and orders stay on this device.</p>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
