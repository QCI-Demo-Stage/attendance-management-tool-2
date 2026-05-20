import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AuthUser, LoginRequest } from "../types/auth";
import { login as loginRequest, logout as logoutRequest } from "../api/authClient";

const STORAGE_KEY = "amt2_auth_session_v1";

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  status: "idle" | "loading" | "authenticated";
  error: string | null;
}

export type AuthContextValue = AuthState & {
  login: (req: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredSession(): { accessToken: string; user: AuthUser } | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return null;
    const rec = parsed as Record<string, unknown>;
    const accessToken = rec.accessToken;
    const user = rec.user;
    if (typeof accessToken !== "string" || !user || typeof user !== "object") return null;
    const u = user as Record<string, unknown>;
    const id = String(u.id ?? "");
    const email = String(u.email ?? "");
    const role = u.role === "administrator" || u.role === "employee" ? u.role : null;
    if (!id || !email || !role) return null;
    return {
      accessToken,
      user: {
        id,
        email,
        role,
        displayName: typeof u.displayName === "string" ? u.displayName : undefined,
      },
    };
  } catch {
    return null;
  }
}

function writeStoredSession(session: { accessToken: string; user: AuthUser } | null) {
  if (!session) {
    sessionStorage.removeItem(STORAGE_KEY);
    return;
  }
  sessionStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ accessToken: session.accessToken, user: session.user }),
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const initial = readStoredSession();
  const [user, setUser] = useState<AuthUser | null>(initial?.user ?? null);
  const [accessToken, setAccessToken] = useState<string | null>(initial?.accessToken ?? null);
  const [status, setStatus] = useState<AuthState["status"]>(
    initial ? "authenticated" : "idle",
  );
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const login = useCallback(async (req: LoginRequest) => {
    setError(null);
    setStatus("loading");
    try {
      const res = await loginRequest(req);
      setUser(res.user);
      setAccessToken(res.accessToken);
      writeStoredSession({ accessToken: res.accessToken, user: res.user });
      setStatus("authenticated");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Sign-in failed.";
      setError(message);
      setStatus("idle");
      throw e;
    }
  }, []);

  const logout = useCallback(async () => {
    setError(null);
    const token = accessToken;
    if (!token) {
      setUser(null);
      setAccessToken(null);
      writeStoredSession(null);
      setStatus("idle");
      return;
    }
    setStatus("loading");
    try {
      await logoutRequest(token);
    } catch {
      // Still clear local session so the user is not trapped behind a broken logout endpoint.
    } finally {
      setUser(null);
      setAccessToken(null);
      writeStoredSession(null);
      setStatus("idle");
    }
  }, [accessToken]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      status,
      error,
      login,
      logout,
      clearError,
    }),
    [user, accessToken, status, error, login, logout, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
