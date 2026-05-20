import type { LoginRequest, LoginResponse } from '../types/auth'

function apiBase(): string {
  const raw = import.meta.env.VITE_API_BASE_URL as string | undefined
  return (raw ?? '').replace(/\/$/, '')
}

function parseErrorMessage(body: string): string {
  let message = 'Sign-in failed. Please try again.'
  try {
    const json: unknown = JSON.parse(body)
    if (
      json &&
      typeof json === 'object' &&
      'message' in json &&
      typeof (json as { message: unknown }).message === 'string'
    ) {
      message = (json as { message: string }).message
    }
  } catch {
    /* keep default */
  }
  return message
}

/**
 * POST /auth/login — integrates with backend authentication.
 */
export async function loginApi(body: LoginRequest): Promise<LoginResponse> {
  const base = apiBase()
  const res = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const text = await res.text()
  if (!res.ok) {
    throw new Error(parseErrorMessage(text))
  }
  return JSON.parse(text) as LoginResponse
}

/**
 * POST /auth/logout — invalidates session on the server when possible.
 */
export async function logoutApi(token: string): Promise<void> {
  const base = apiBase()
  const res = await fetch(`${base}/auth/logout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(parseErrorMessage(text) || 'Unable to sign out. Please try again.')
  }
}
