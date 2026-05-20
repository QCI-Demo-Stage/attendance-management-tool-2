import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as authApi from "@/api/auth";
import type { AuthUser, LoginRequest, UserRole } from "@/types/auth";
import { AuthApiError } from "@/types/auth";

const TOKEN_KEY = "amt2_auth_token";
const USER_KEY = "amt2_auth_user";

function readStoredSession(): { token: string; user: AuthUser } | null {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const raw = sessionStorage.getItem(USER_KEY);
    if (!token || !raw) return null;
    const user = JSON.parse(raw) as AuthUser;
    if (!user?.id || !user?.email || !user?.role) return null;
    return { token, user };
  } catch {
    return null;
  }
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
}

interface AuthContextValue extends AuthState {
  isAuthenticated: boolean;
  isSubmitting: boolean;
  error: string | null;
  clearError: () => void;
  signIn: (payload: LoginRequest) => Promise<void>;
  signOut: () => Promise<void>;
  portal: UserRole | null;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const initial = readStoredSession();
  const [token, setToken] = useState<string | null>(initial?.token ?? null);
  const [user, setUser] = useState<AuthUser | null>(initial?.user ?? null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const signIn = useCallback(async (payload: LoginRequest) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await authApi.login(payload);
      sessionStorage.setItem(TOKEN_KEY, res.token);
      sessionStorage.setItem(USER_KEY, JSON.stringify(res.user));
      setToken(res.token);
      setUser(res.user);
    } catch (e) {
      const message = e instanceof AuthApiError ? e.message : "Sign-in failed. Please try again.";
      setError(message);
      throw e;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      await authApi.logout(token);
    } catch {
      /* still clear local session */
    } finally {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
      setToken(null);
      setUser(null);
      setIsSubmitting(false);
    }
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isSubmitting,
      error,
      clearError,
      signIn,
      signOut,
      portal: user?.role ?? null,
    }),
    [token, user, isSubmitting, error, clearError, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components -- hook is intentionally exported next to the provider
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
