import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  getSession as getSessionRequest,
  login as loginRequest,
  logout as logoutRequest,
} from '../api/auth'
import type { AuthUser, LoginRequest } from '../types/auth'

const SESSION_KEY = 'amt2_auth_session'

interface StoredSession {
  token: string
  user: AuthUser
}

function readStoredSession(): StoredSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    const { token, user } = parsed as Partial<StoredSession>
    if (typeof token !== 'string' || !user || typeof user !== 'object')
      return null
    if (!('id' in user) || !('email' in user) || !('role' in user)) return null
    return { token, user: user as AuthUser }
  } catch {
    return null
  }
}

function writeStoredSession(session: StoredSession | null) {
  if (!session) sessionStorage.removeItem(SESSION_KEY)
  else sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  isSubmitting: boolean
  lastError: string | null
  login: (payload: LoginRequest) => Promise<void>
  logout: () => Promise<void>
  clearError: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const initial = readStoredSession()
  const [user, setUser] = useState<AuthUser | null>(initial?.user ?? null)
  const [token, setToken] = useState<string | null>(initial?.token ?? null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [lastError, setLastError] = useState<string | null>(null)

  useEffect(() => {
    const stored = readStoredSession()
    if (!stored?.token) return
    let cancelled = false
    void (async () => {
      try {
        const { user } = await getSessionRequest(stored.token)
        if (cancelled) return
        setUser(user)
        setToken(stored.token)
        writeStoredSession({ token: stored.token, user })
      } catch {
        if (cancelled) return
        setUser(null)
        setToken(null)
        writeStoredSession(null)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const clearError = useCallback(() => setLastError(null), [])

  const login = useCallback(async (payload: LoginRequest) => {
    setIsSubmitting(true)
    setLastError(null)
    try {
      const result = await loginRequest(payload)
      setUser(result.user)
      setToken(result.token)
      writeStoredSession({ token: result.token, user: result.user })
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Login failed'
      setLastError(message)
      throw e
    } finally {
      setIsSubmitting(false)
    }
  }, [])

  const logout = useCallback(async () => {
    setLastError(null)
    const current = token
    try {
      if (current) await logoutRequest(current)
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Logout failed'
      setLastError(message)
    } finally {
      setUser(null)
      setToken(null)
      writeStoredSession(null)
    }
  }, [token])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isSubmitting,
      lastError,
      login,
      logout,
      clearError,
    }),
    [user, token, isSubmitting, lastError, login, logout, clearError],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Hook is intentionally co-located with the provider for this module.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
