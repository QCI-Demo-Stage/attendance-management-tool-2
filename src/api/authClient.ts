import type {
  AuthUser,
  LoginCredentials,
  LoginSuccessResponse,
} from "@/types/auth";
import { AuthApiError, type LoginFailureReason } from "@/types/auth";
import { resolveBaseUrl } from "@/config/runtimeEnv";

function mapStatusToReason(status: number): LoginFailureReason {
  if (status === 401 || status === 403) return "invalid_credentials";
  if (status >= 500) return "server";
  return "unknown";
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseUser(value: unknown): AuthUser | null {
  if (!isRecord(value)) return null;
  const { id, email, role } = value;
  if (
    typeof id === "string" &&
    typeof email === "string" &&
    (role === "employee" || role === "administrator")
  ) {
    return { id, email, role };
  }
  return null;
}

function parseLoginSuccess(value: unknown): LoginSuccessResponse | null {
  if (!isRecord(value)) return null;
  const token = value.token;
  const user = parseUser(value.user);
  if (typeof token === "string" && user) {
    return { token, user };
  }
  return null;
}

export type AuthHttpDeps = {
  fetchImpl?: typeof fetch;
};

export async function loginRequest(
  credentials: LoginCredentials,
  deps?: AuthHttpDeps,
): Promise<LoginSuccessResponse> {
  const fetchFn = deps?.fetchImpl ?? globalThis.fetch;
  const base = resolveBaseUrl();
  const url = `${base}/api/auth/login`;

  let response: Response;
  try {
    response = await fetchFn(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: credentials.email.trim(),
        password: credentials.password,
        role: credentials.role,
      }),
      credentials: "include",
    });
  } catch {
    throw new AuthApiError(
      "Unable to reach the server. Check your connection and try again.",
      0,
      "network",
    );
  }

  const body = await parseJsonSafe(response);

  if (!response.ok) {
    const messageFromServer =
      isRecord(body) && typeof body.message === "string"
        ? body.message
        : "Sign-in failed. Verify your email, password, and selected portal.";
    throw new AuthApiError(
      messageFromServer,
      response.status,
      mapStatusToReason(response.status),
    );
  }

  const parsed = parseLoginSuccess(body);
  if (!parsed) {
    throw new AuthApiError(
      "Unexpected response from the server. Please contact support.",
      response.status,
      "unknown",
    );
  }

  return parsed;
}

export async function logoutRequest(
  token: string,
  deps?: AuthHttpDeps,
): Promise<void> {
  const fetchFn = deps?.fetchImpl ?? globalThis.fetch;
  const base = resolveBaseUrl();
  const url = `${base}/api/auth/logout`;

  try {
    await fetchFn(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      credentials: "include",
    });
  } catch {
    // Best-effort logout: still clear client session even if the network fails.
  }
}
