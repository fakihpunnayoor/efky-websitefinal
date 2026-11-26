import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useRouter } from '../lib/router'
import * as auth from '../lib/auth'
import { isSupabaseConfigured } from '../lib/supabaseConfig'
import { toProfile } from '../lib/profile'
import { isProtectedPath } from '../lib/legacy'

/*
  Who is signed in?
    status: 'unconfigured' (no Supabase keys) | 'loading' | 'signedOut' | 'signedIn'
  A visitor who is signed out can browse, but cart / checkout / orders / account all ask them to sign in.
*/

const AuthContext = createContext(null)
const INTENT_KEY = 'efky.intent'

export function AuthProvider({ children }) {
  const { navigate } = useRouter()
  const [session, setSession] = useState(auth.getSession)
  const [ready, setReady] = useState(() => !isSupabaseConfigured || !auth.hasOAuthParams())
  const [loginOpen, setLoginOpen] = useState(false)
  const [loginNotice, setLoginNotice] = useState('')

  useEffect(() => auth.subscribe(setSession), [])

  // finish a Google sign-in if we just came back from Google
  useEffect(() => {
    if (!isSupabaseConfigured) return
    let live = true
    auth.initAuth().then(({ exchanged }) => {
      if (!live) return
      const err = auth.consumeOAuthError()
      if (err) {
        setLoginNotice(err)
        setLoginOpen(true)
      }
      if (exchanged) {
        let to = null
        try {
          to = sessionStorage.getItem(auth.AFTER_LOGIN_KEY)
          sessionStorage.removeItem(auth.AFTER_LOGIN_KEY)
        } catch {
          /* ignore */
        }
        if (to) navigate(to.split('?')[0], { replace: true }) // back to the page they were on
      }
      setReady(true)
    })
    return () => {
      live = false
    }
  }, [navigate])

  // signed in (here or in another tab) -> the login box is no longer needed
  useEffect(() => {
    if (session && loginOpen) setLoginOpen(false)
  }, [session, loginOpen])

  const status = !isSupabaseConfigured ? 'unconfigured' : !ready ? 'loading' : session ? 'signedIn' : 'signedOut'
  const user = status === 'signedIn' ? session.user : null
  const profile = useMemo(() => toProfile(user), [user])

  const openLogin = useCallback((intent) => {
    try {
      if (intent) sessionStorage.setItem(INTENT_KEY, JSON.stringify(intent))
      else sessionStorage.removeItem(INTENT_KEY)
    } catch {
      /* ignore */
    }
    setLoginOpen(true)
  }, [])

  const closeLogin = useCallback(({ keepIntent = false } = {}) => {
    setLoginOpen(false)
    setLoginNotice('')
    if (!keepIntent) {
      try {
        sessionStorage.removeItem(INTENT_KEY)
      } catch {
        /* ignore */
      }
    }
  }, [])

  // what the person was trying to do before we asked them to sign in
  const takeIntent = useCallback(() => {
    try {
      const raw = sessionStorage.getItem(INTENT_KEY)
      sessionStorage.removeItem(INTENT_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  }, [])

  const signOut = useCallback(async () => {
    const uid = session?.user?.id
    try {
      sessionStorage.removeItem(INTENT_KEY)
      if (uid) sessionStorage.removeItem(`efky.checkout.v1.${uid}`)
    } catch {
      /* ignore */
    }
    await auth.signOut()
    if (isProtectedPath(window.location.pathname)) navigate('/products', { replace: true })
  }, [session, navigate])

  const value = {
    status,
    user,
    profile,
    isConfigured: isSupabaseConfigured,
    loginOpen,
    loginNotice,
    openLogin,
    closeLogin,
    takeIntent,
    signOut,
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
