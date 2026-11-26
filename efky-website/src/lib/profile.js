// Turns a Supabase user object into the same simple shape for EVERY kind of account
// (Google or guest), so the Account screen works identically for everyone.

export function toProfile(user) {
  if (!user) return null
  const meta = user.user_metadata ?? {}
  const isGuest = Boolean(user.is_anonymous)
  const provider = isGuest ? 'guest' : (user.app_metadata?.provider ?? 'email')
  const name = (meta.full_name || meta.name || '').trim()
  const email = user.email || ''
  const initialSource = name || email
  return {
    id: user.id,
    name,
    email,
    emailVerified: Boolean(user.email_confirmed_at || meta.email_verified),
    isGuest,
    provider, // 'google' | 'guest' | ...
    providerLabel: provider === 'google' ? 'Google' : provider === 'guest' ? 'Guest' : provider,
    avatar: meta.avatar_url || meta.picture || '',
    createdAt: user.created_at,
    initial: initialSource ? initialSource.trim()[0].toUpperCase() : '', // guests show a person icon
  }
}
