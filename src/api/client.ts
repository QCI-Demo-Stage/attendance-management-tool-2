import { AuthApiError } from "@/types/auth";

const TOKEN_HEADER = "Authorization";

function getBaseUrl(): string {
  const base = import.meta.env.VITE_API_BASE_URL;
  if (!base || typeof base !== "string") {
    return "/api";
  }
  return base.replace(/\/$/, "");
}

export async function apiFetch(
  path: string,
  init: RequestInit & { token?: string | null } = {},
): Promise<Response> {
  const { token, ...rest } = init;
  const url = `${getBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = new Headers(rest.headers);
  headers.set("Accept", "application/json");
  if (rest.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set(TOKEN_HEADER, `Bearer ${token}`);
  }
  const response = await fetch(url, { ...rest, headers });
  return response;
}

export async function parseJsonError(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json();
    if (data && typeof data === "object" && "message" in data && typeof data.message === "string") {
      return data.message;
    }
    if (data && typeof data === "object" && "error" in data && typeof data.error === "string") {
      return data.error;
    }
  } catch {
    /* ignore */
  }
  return response.statusText || "Request failed";
}

export async function ensureOk(response: Response): Promise<void> {
  if (response.ok) return;
  const message = await parseJsonError(response);
  throw new AuthApiError(message, response.status);
}
