import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AuthContext = createContext(null)

const demoUser = {
  name: 'Joan Munyi',
  email: 'joan@supertaka.co.ke',
  initials: 'JM',
  role: 'Marketplace operator',
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const savedUser = window.localStorage.getItem('supertaka_user')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setIsReady(true)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isReady,
      signIn(email) {
        const nextUser = {
          ...demoUser,
          email: email || demoUser.email,
          initials: email ? email.slice(0, 2).toUpperCase() : demoUser.initials,
        }
        window.localStorage.setItem('supertaka_user', JSON.stringify(nextUser))
        setUser(nextUser)
      },
      signOut() {
        window.localStorage.removeItem('supertaka_user')
        setUser(null)
      },
    }),
    [isReady, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
