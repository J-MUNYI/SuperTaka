import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'

const AuthContext = createContext(null)

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isReady, setIsReady] = useState(false)

  // ── Re-hydrate user from session on mount ───────
  useEffect(() => {
    let cancelled = false

    async function loadUser() {
      try {
        // Token is now in HTTP-only cookie, sent automatically with credentials
        const res = await fetch(`${API_BASE}/api/auth/me`, {
          credentials: 'include',
        })
        if (!res.ok) {
          if (!cancelled) setIsReady(true)
          return
        }
        const data = await res.json()

        if (!cancelled && data.success) {
          setUser(data.user)
          // Optional: cache user data for offline access
          localStorage.setItem('supertaka_user', JSON.stringify(data.user))
        }
      } catch {
        // Not authenticated - that's okay
      } finally {
        if (!cancelled) setIsReady(true)
      }
    }

    loadUser()
    return () => { cancelled = true }
  }, [])

  // ── Sign in ──────────────────────────────────────
  const signIn = useCallback(async (email, password) => {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    })

    const data = await res.json()
    if (!res.ok || !data.success) throw new Error(data.message || 'Login failed')

    setUser(data.user)
    localStorage.setItem('supertaka_user', JSON.stringify(data.user))
    return data.user
  }, [])

  // ── Sign out ──────────────────────────────────────
  const signOut = useCallback(async () => {
    // Optional: call logout endpoint to clear server-side session
    try {
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      })
    } catch { /* ignore */ }

    localStorage.removeItem('supertaka_user')
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, isReady, signIn, signOut }),
    [user, isReady, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}