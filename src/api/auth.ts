import { apiFetch, ensureOk, parseJsonError } from "@/api/client";
import type { LoginRequest, LoginResponse } from "@/types/auth";
import { AuthApiError } from "@/types/auth";

export async function login(body: LoginRequest): Promise<LoginResponse> {
  const response = await apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const message = await parseJsonError(response);
    throw new AuthApiError(message, response.status);
  }
  const data = (await response.json()) as LoginResponse;
  if (!data?.token || !data?.user?.role) {
    throw new AuthApiError("Invalid response from server", response.status, "INVALID_RESPONSE");
  }
  return data;
}

export async function logout(token: string | null): Promise<void> {
  if (!token) return;
  const response = await apiFetch("/auth/logout", {
    method: "POST",
    token,
  });
  await ensureOk(response);
}
