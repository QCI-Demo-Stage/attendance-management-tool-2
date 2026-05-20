import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AuthUser, UserRole } from '../types/auth'
import { loginApi, logoutApi } from '../services/authApi'
import { AuthContext, type AuthContextValue } from './auth-context'

const STORAGE_KEY = 'amt2_auth_session'

interface StoredSession {
  token: string
  user: AuthUser
}

function readSession(): StoredSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (
      parsed &&
      typeof parsed === 'object' &&
      'token' in parsed &&
      'user' in parsed &&
      typeof (parsed as StoredSession).token === 'string' &&
      (parsed as StoredSession).user &&
      typeof (parsed as StoredSession).user === 'object'
    ) {
      return parsed as StoredSession
    }
  } catch {
    /* ignore corrupt storage */
  }
  return null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const stored = readSession()
  const [token, setToken] = useState<string | null>(stored?.token ?? null)
  const [user, setUser] = useState<AuthUser | null>(stored?.user ?? null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (token && user) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user } satisfies StoredSession))
    } else {
      sessionStorage.removeItem(STORAGE_KEY)
    }
  }, [token, user])

  const login = useCallback(async (email: string, password: string, role: UserRole) => {
    setIsLoading(true)
    try {
      const data = await loginApi({ email, password, role })
      setToken(data.token)
      setUser(data.user)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    if (!token) {
      setToken(null)
      setUser(null)
      return
    }
    setIsLoading(true)
    try {
      await logoutApi(token)
    } catch {
      /* Local session is cleared so the user is not trapped behind a broken API. */
    } finally {
      setToken(null)
      setUser(null)
      setIsLoading(false)
    }
  }, [token])

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isLoading,
      login,
      logout,
    }),
    [token, user, isLoading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
