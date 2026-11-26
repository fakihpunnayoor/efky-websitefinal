import { SUPABASE_URL, SUPABASE_KEY, isSupabaseConfigured, keyIsJwt } from './supabaseConfig'

/*
  Supabase Auth (GoTrue) client — plain fetch, no extra package.

    • Google sign-in   -> OAuth with PKCE (redirect to Google and back)
    • Guest            -> anonymous account created instantly, no form and no code
    • Session          -> kept in localStorage, refreshed automatically, synced across tabs
    • Sign out         -> clears the session and revokes it on the server

  Nothing here needs a secret: it only uses your public (anon) key. The Google and SMS
  credentials live inside the Supabase dashboard — see SETUP.md.
*/

const SESSION_KEY = 'efky.auth.session'
const VERIFIER_KEY = 'efky.auth.verifier'
export const AFTER_LOGIN_KEY = 'efky.afterLogin'
const REFRESH_MARGIN = 60 // seconds before expiry when we refresh

export class AuthError extends Error {
  constructor(message, status = 0, code = '') {
    super(message)
    this.name = 'AuthError'
    this.status = status
    this.code = code
  }
}

// ---------------------------------------------------------------- tiny store
const listeners = new Set()
let session = readSession()
let refreshTimer = null
let refreshing = null
let initPromise = null
let oauthError = null

function readSession() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY))
    return s && s.access_token && s.refresh_token && s.user ? s : null
  } catch {
    return null
  }
}

function setSession(next) {
  session = next
  try {
    if (next) localStorage.setItem(SESSION_KEY, JSON.stringify(next))
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    /* storage unavailable */
  }
  scheduleRefresh()
  listeners.forEach((fn) => fn(session))
}

export const getSession = () => session
export const getUser = () => session?.user ?? null

export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

// signed out in another tab (or signed in) -> follow it
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== SESSION_KEY) return
    session = readSession()
    scheduleRefresh()
    listeners.forEach((fn) => fn(session))
  })
}

// ---------------------------------------------------------------- http helper
async function gotrue(path, { method = 'POST', body, token } = {}) {
  const headers = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }
  const bearer = token ?? (keyIsJwt ? SUPABASE_KEY : '')
  if (bearer) headers.Authorization = `Bearer ${bearer}`

  let res
  try {
    res = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new AuthError('Network error — please check your connection and try again.')
  }

  const text = await res.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    /* not json */
  }
  if (!res.ok) {
    const code = data?.error_code || data?.code || data?.error || ''
    const raw = data?.msg || data?.message || data?.error_description || res.statusText || 'Request failed'
    throw new AuthError(friendlyMessage(code, raw, res.status), res.status, String(code))
  }
  return data
}

function friendlyMessage(code, raw, status) {
  const c = String(code)
  if (c === 'over_request_rate_limit' || status === 429) return 'Too many attempts. Please wait a minute and try again.'
  if (c === 'anonymous_provider_disabled' || /anonymous sign-ins are disabled/i.test(raw)) return 'Guest sign-in is not enabled yet.'
  return raw
}

function toSession(data) {
  if (!data?.access_token) throw new AuthError('Sign-in failed. Please try again.')
  const expiresAt = data.expires_at ?? Math.floor(Date.now() / 1000) + (data.expires_in ?? 3600)
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: expiresAt,
    user: data.user,
  }
}

// ---------------------------------------------------------------- PKCE
const b64url = (bytes) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

async function pkcePair() {
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(56)))
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return { verifier, challenge: b64url(new Uint8Array(digest)) }
}

// ---------------------------------------------------------------- Google
export async function signInWithGoogle() {
  if (!isSupabaseConfigured) throw new AuthError('Sign-in is not set up yet.')
  const { verifier, challenge } = await pkcePair()
  try {
    localStorage.setItem(VERIFIER_KEY, verifier)
    sessionStorage.setItem(AFTER_LOGIN_KEY, window.location.pathname + window.location.search)
  } catch {
    throw new AuthError('Your browser is blocking storage, so Google sign-in cannot continue.')
  }
  const params = new URLSearchParams({
    provider: 'google',
    redirect_to: `${window.location.origin}/`,
    code_challenge: challenge,
    code_challenge_method: 's256',
  })
  window.location.assign(`${SUPABASE_URL}/auth/v1/authorize?${params}`)
}

// Runs once when the app opens: finishes a Google sign-in (?code=…) if we just came back from Google
async function handleOAuthReturn() {
  const url = new URL(window.location.href)
  const hash = new URLSearchParams(url.hash.replace(/^#/, ''))
  const err = url.searchParams.get('error_description') || hash.get('error_description')
  const code = url.searchParams.get('code')
  if (!err && !code) return { exchanged: false }

  // tidy the address bar either way
  window.history.replaceState({}, '', url.pathname)

  if (err) {
    oauthError = err.replace(/\+/g, ' ')
    return { exchanged: false }
  }
  const verifier = localStorage.getItem(VERIFIER_KEY)
  localStorage.removeItem(VERIFIER_KEY)
  if (!verifier) {
    oauthError = 'Your sign-in session expired. Please try again.'
    return { exchanged: false }
  }
  try {
    const data = await gotrue('token?grant_type=pkce', { body: { auth_code: code, code_verifier: verifier } })
    setSession(toSession(data))
    return { exchanged: true }
  } catch (e) {
    oauthError = e.message
    return { exchanged: false }
  }
}

export function consumeOAuthError() {
  const e = oauthError
  oauthError = null
  return e
}

// ---------------------------------------------------------------- Guest
// "Continue as Guest": Supabase creates an anonymous account straight away (no form, no OTP).
// It is a real account — its cart, addresses and orders are private to it like any other —
// but it only lives in this browser. (Needs "Allow anonymous sign-ins" switched on in Supabase.)
export async function signInAsGuest() {
  if (!isSupabaseConfigured) throw new AuthError('Sign-in is not set up yet.')
  const data = await gotrue('signup', { body: { data: {} } })
  const next = toSession(data)
  setSession(next)
  return next
}

// ---------------------------------------------------------------- tokens
export async function refreshSession() {
  if (!session) return null
  if (refreshing) return refreshing
  const token = session.refresh_token
  refreshing = (async () => {
    try {
      const data = await gotrue('token?grant_type=refresh_token', { body: { refresh_token: token } })
      const next = toSession(data)
      setSession(next)
      return next
    } catch (e) {
      // refresh token rejected -> this session is over; a network blip just retries later
      if (e.status === 400 || e.status === 401 || e.status === 403) setSession(null)
      else scheduleRefresh(30)
      throw e
    } finally {
      refreshing = null
    }
  })()
  return refreshing
}

function scheduleRefresh(overrideSeconds) {
  clearTimeout(refreshTimer)
  if (!session) return
  const secs = overrideSeconds ?? Math.max(1, session.expires_at - Math.floor(Date.now() / 1000) - REFRESH_MARGIN)
  refreshTimer = setTimeout(() => refreshSession().catch(() => {}), secs * 1000)
}

// A valid access token for API calls (refreshes first if it is about to expire)
export async function getAccessToken() {
  if (!session) return null
  if (session.expires_at - Math.floor(Date.now() / 1000) < REFRESH_MARGIN) {
    try {
      await refreshSession()
    } catch {
      /* fall through: the old token may still work for a few seconds */
    }
  }
  return session?.access_token ?? null
}

// The server said our token is no good even after a refresh
export function invalidateSession() {
  setSession(null)
}

// ---------------------------------------------------------------- profile + sign out
export async function updateDisplayName(name) {
  const token = await getAccessToken()
  if (!token) throw new AuthError('Please sign in again.')
  const user = await gotrue('user', { method: 'PUT', token, body: { data: { full_name: name } } })
  setSession({ ...session, user })
  return user
}

export async function signOut() {
  const token = session?.access_token
  localStorage.removeItem(VERIFIER_KEY)
  setSession(null) // the browser is signed out immediately…
  if (token && isSupabaseConfigured) {
    gotrue('logout?scope=local', { token }).catch(() => {}) // …and the server session is revoked in the background
  }
}

// ---------------------------------------------------------------- startup
export function initAuth() {
  if (initPromise) return initPromise
  initPromise = (async () => {
    if (!isSupabaseConfigured) return { exchanged: false }
    const result = await handleOAuthReturn()
    if (session && session.expires_at - Math.floor(Date.now() / 1000) < REFRESH_MARGIN) {
      await refreshSession().catch(() => {})
    } else {
      scheduleRefresh()
    }
    return result
  })()
  return initPromise
}

export const hasOAuthParams = () => {
  const u = new URL(window.location.href)
  return u.searchParams.has('code') || u.searchParams.has('error_description')
}
