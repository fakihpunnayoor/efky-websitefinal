import { SUPABASE_URL, SUPABASE_KEY, keyIsJwt } from './supabaseConfig'
import { AuthError, getAccessToken, invalidateSession, refreshSession } from './auth'

/*
  Tiny Supabase (PostgREST) client — plain fetch.
  Every request is made AS THE SIGNED-IN USER (their access token), so the database's
  Row Level Security only ever returns that user's own rows. See supabase/schema.sql.
*/

export class SupabaseError extends Error {
  constructor(message, status, code) {
    super(message)
    this.name = 'SupabaseError'
    this.status = status
    this.code = code
  }
}

/**
 * rest('orders?select=*&order=created_at.desc')
 * rest('orders', { method: 'POST', body: {...}, prefer: 'return=representation' })
 */
export async function rest(path, { method = 'GET', body, prefer, keepalive = false } = {}) {
  const send = (token) => {
    const headers = { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
    if (prefer) headers.Prefer = prefer
    return fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      keepalive,
    })
  }

  let token = await getAccessToken()
  if (!token) throw new AuthError('Please sign in to continue.', 401, 'not_signed_in')

  let res
  try {
    res = await send(token)
    if (res.status === 401) {
      // access token rejected -> try once with a fresh one
      const fresh = await refreshSession().catch(() => null)
      if (fresh?.access_token) res = await send(fresh.access_token)
      if (res.status === 401) {
        invalidateSession()
        throw new AuthError('Your session has expired. Please sign in again.', 401, 'session_expired')
      }
    }
  } catch (e) {
    if (e instanceof AuthError) throw e
    throw new SupabaseError('Network error — could not reach the database.', 0)
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new SupabaseError(err.message || res.statusText || 'Request failed', res.status, err.code)
  }
  if (res.status === 204) return null
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

export { keyIsJwt }
