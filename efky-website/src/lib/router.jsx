import { createContext, useCallback, useContext, useEffect, useState } from 'react'

/*
  Tiny history-based router, so the site needs no extra packages.
  - <Router>      wraps the app and tracks the current path
  - <Link to="/"> client-side navigation (a normal <a> underneath)
  - useRouter()   -> { path, navigate }
*/

const RouterContext = createContext({ path: '/', navigate: () => {} })

const normalize = (p) => {
  const clean = (p || '/').split('?')[0].split('#')[0]
  return clean.length > 1 ? clean.replace(/\/+$/, '') : '/'
}

export function Router({ children }) {
  const [path, setPath] = useState(() => normalize(window.location.pathname))

  useEffect(() => {
    const onPop = () => setPath(normalize(window.location.pathname))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = useCallback((to, { replace = false } = {}) => {
    const next = normalize(to)
    if (next !== normalize(window.location.pathname)) {
      window.history[replace ? 'replaceState' : 'pushState']({}, '', next)
      setPath(next)
    }
    window.scrollTo(0, 0)
  }, [])

  return <RouterContext.Provider value={{ path, navigate }}>{children}</RouterContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useRouter = () => useContext(RouterContext)

export function Link({ to, onClick, children, ...rest }) {
  const { navigate } = useRouter()

  const handleClick = (e) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (to.startsWith('#')) return // in-page anchors are handled by the browser
    e.preventDefault()
    navigate(to)
  }

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  )
}

/**
 * Match a path against a list of [pattern, component] pairs. Patterns may contain :params
 *   matchRoute([['/order/:id', OrderPage, { auth: true }]], '/order/EF-123')
 *     -> { component, params: { id: 'EF-123' }, meta: { auth: true } }
 */
// eslint-disable-next-line react-refresh/only-export-components
export function matchRoute(routes, path) {
  for (const [pattern, component, meta] of routes) {
    const p = pattern.split('/').filter(Boolean)
    const a = path.split('/').filter(Boolean)
    if (p.length !== a.length) continue
    const params = {}
    const ok = p.every((seg, i) => {
      if (seg.startsWith(':')) {
        params[seg.slice(1)] = decodeURIComponent(a[i])
        return true
      }
      return seg === a[i]
    })
    if (ok) return { component, params, meta: meta ?? {} }
  }
  return null
}
