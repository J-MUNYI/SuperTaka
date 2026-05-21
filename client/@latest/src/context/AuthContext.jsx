import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'

const AuthContext = createContext(null)

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isReady, setIsReady] = useState(false)

  // ── Re-hydrate user from persisted JWT on mount ───────
  useEffect(() => {
    let cancelled = false
    const token = localStorage.getItem('supertaka_token')

    async function loadUser() {
      if (!token) {
        if (!cancelled) setIsReady(true)
        return
      }

      try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) throw new Error('Session expired')
        const data = await res.json()

        if (!cancelled && data.success) {
          setUser(data.user)
          localStorage.setItem('supertaka_user', JSON.stringify(data.user))
        }
      } catch {
        discardToken()
      } finally {
        if (!cancelled) setIsReady(true)
      }
    }

    loadUser()
    return () => { cancelled = true }
  }, [])

  // ── Sign in (real API call, no mock/fallback) ─────────
  const signIn = useCallback(async (email, password) => {
    const token = localStorage.getItem('supertaka_token')
    // Re-use existing session if token is still valid
    if (token) {
      try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const data = await res.json()
          setUser(data.user)
          localStorage.setItem('supertaka_user', JSON.stringify(data.user))
          return data.user
        }
      } catch { /* fall through to fresh login */ }
    }

    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    })

    const data = await res.json()
    if (!res.ok || !data.success) throw new Error(data.message || 'Login failed')

    localStorage.setItem('supertaka_token', data.token)
    localStorage.setItem('supertaka_user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }, [])

  // ── Sign out ──────────────────────────────────────────
  const signOut = useCallback(() => {
    discardToken()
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

function discardToken() {
  localStorage.removeItem('supertaka_token')
  localStorage.removeItem('supertaka_user')
}
