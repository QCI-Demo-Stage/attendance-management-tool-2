import type { LoginRequest, LoginSuccessResponse } from "../types/auth";
import { AuthApiError } from "../types/auth";
import { getApiBaseUrl } from "./apiBaseUrl";

function parseJsonSafe(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

function messageFromBody(body: unknown): string | undefined {
  if (!body || typeof body !== "object") return undefined;
  const rec = body as Record<string, unknown>;
  const msg = rec.message ?? rec.error;
  if (typeof msg === "string" && msg.trim()) return msg;
  if (Array.isArray(rec.errors) && rec.errors.every((e) => typeof e === "string")) {
    return rec.errors.join(" ");
  }
  return undefined;
}

/**
 * REST client for authentication. Endpoints are relative to `VITE_API_BASE_URL`
 * (empty string uses same-origin during development).
 */
export async function login(request: LoginRequest): Promise<LoginSuccessResponse> {
  const base = getApiBaseUrl();
  const res = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(request),
  });

  const text = await res.text();
  const body = text ? parseJsonSafe(text) : undefined;

  if (!res.ok) {
    const msg =
      messageFromBody(body) ??
      (res.status === 401
        ? "Incorrect email or password."
        : "Sign-in failed. Please try again.");
    throw new AuthApiError(msg, res.status, body);
  }

  if (!body || typeof body !== "object") {
    throw new AuthApiError("Unexpected response from server.", res.status, body);
  }

  const rec = body as Record<string, unknown>;
  const accessToken = rec.accessToken ?? rec.token;
  const user = rec.user;

  if (typeof accessToken !== "string" || !user || typeof user !== "object") {
    throw new AuthApiError("Unexpected response from server.", res.status, body);
  }

  const u = user as Record<string, unknown>;
  const id = String(u.id ?? "");
  const email = String(u.email ?? "");
  const role = u.role === "administrator" || u.role === "employee" ? u.role : undefined;

  if (!id || !email || !role) {
    throw new AuthApiError("Unexpected response from server.", res.status, body);
  }

  return {
    accessToken,
    user: {
      id,
      email,
      role,
      displayName: typeof u.displayName === "string" ? u.displayName : undefined,
    },
  };
}

export async function logout(accessToken: string): Promise<void> {
  const base = getApiBaseUrl();
  const res = await fetch(`${base}/api/auth/logout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    credentials: "include",
  });

  if (!res.ok && res.status !== 204) {
    const text = await res.text();
    const body = text ? parseJsonSafe(text) : undefined;
    const msg = messageFromBody(body) ?? "Sign-out failed. Please try again.";
    throw new AuthApiError(msg, res.status, body);
  }
}
