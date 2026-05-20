import {
  createContext,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { loginRequest, logoutRequest } from "@/api/authClient";
import type { AuthUser, LoginCredentials } from "@/types/auth";
import { AuthApiError } from "@/types/auth";

const STORAGE_KEY = "amt2.auth.session.v1";

interface StoredSession {
  token: string;
  user: AuthUser;
}

function readStoredSession(): StoredSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "token" in parsed &&
      "user" in parsed
    ) {
      const token = (parsed as { token?: unknown }).token;
      const user = (parsed as { user?: unknown }).user;
      if (
        typeof token === "string" &&
        typeof user === "object" &&
        user !== null &&
        typeof (user as AuthUser).id === "string" &&
        typeof (user as AuthUser).email === "string" &&
        ((user as AuthUser).role === "employee" ||
          (user as AuthUser).role === "administrator")
      ) {
        return { token, user: user as AuthUser };
      }
    }
  } catch {
    return null;
  }
  return null;
}

function writeStoredSession(session: StoredSession | null) {
  if (!session) {
    sessionStorage.removeItem(STORAGE_KEY);
    return;
  }
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isSubmitting: boolean;
  serverMessage: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  dismissServerMessage: () => void;
}

// eslint-disable-next-line react-refresh/only-export-components -- context must live alongside its provider in this module
export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const initial = readStoredSession();
  const [user, setUser] = useState<AuthUser | null>(initial?.user ?? null);
  const [token, setToken] = useState<string | null>(initial?.token ?? null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverMessage, setServerMessage] = useState<string | null>(null);

  const dismissServerMessage = useCallback(() => {
    setServerMessage(null);
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    setServerMessage(null);
    setIsSubmitting(true);
    try {
      const result = await loginRequest(credentials);
      setUser(result.user);
      setToken(result.token);
      writeStoredSession({ token: result.token, user: result.user });
    } catch (error) {
      if (error instanceof AuthApiError) {
        setServerMessage(error.message);
      } else if (error instanceof Error) {
        setServerMessage(error.message);
      } else {
        setServerMessage("Something went wrong. Please try again.");
      }
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const logout = useCallback(async () => {
    const currentToken = token;
    setServerMessage(null);
    if (currentToken) {
      await logoutRequest(currentToken);
    }
    setUser(null);
    setToken(null);
    writeStoredSession(null);
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isSubmitting,
      serverMessage,
      login,
      logout,
      dismissServerMessage,
    }),
    [
      dismissServerMessage,
      isSubmitting,
      login,
      logout,
      serverMessage,
      token,
      user,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
