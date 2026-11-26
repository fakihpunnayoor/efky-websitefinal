import SiteNav from '../SiteNav'
import usePageChrome from '../../lib/usePageChrome'
import { useAuth } from '../../context/AuthContext'

// Shown instead of a protected page (checkout, orders…) when nobody is signed in
export default function AuthGate() {
  const { status, openLogin } = useAuth()
  usePageChrome('Sign in | EFKY')

  return (
    <div className="pp">
      <SiteNav />
      <main className="ck">
        <div className="ck-dots" aria-hidden />
        <div className="ck-wrap">
          <div className="ck-empty au-gate">
            {status === 'loading' ? (
              <>
                <span className="spin au-spin-lime" aria-hidden />
                <p className="ck-empty-title">Signing you in…</p>
              </>
            ) : (
              <>
                <span className="ck-empty-icon" aria-hidden>🔒</span>
                <p className="ck-empty-title">Sign in to continue</p>
                <p className="ck-empty-text">Your cart, addresses and orders are private to your account.</p>
                <button type="button" className="ck-link-btn" onClick={() => openLogin()}>
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
