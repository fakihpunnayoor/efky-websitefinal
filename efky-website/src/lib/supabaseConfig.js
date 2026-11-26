/*
  ┌─────────────────────────────────────────────────────────────────────────┐
  │  WHERE THE SUPABASE KEYS GO                                              │
  │                                                                          │
  │  Not in this file. Put them in a file named  .env.local  (project root,  │
  │  next to package.json) — and, once deployed, in your host's              │
  │  "Environment Variables" screen (Vercel / Netlify):                      │
  │                                                                          │
  │      VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co                      │
  │      VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key                 │
  │                                                                          │
  │  Never use the service_role / secret key in this project.                │
  └─────────────────────────────────────────────────────────────────────────┘
*/
export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '')
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || ''
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY)

// Legacy anon keys are JWTs (start with "eyJ") and are also sent as a Bearer token;
// the newer "publishable" keys are not JWTs and go in the apikey header only.
export const keyIsJwt = SUPABASE_KEY.startsWith('eyJ')
