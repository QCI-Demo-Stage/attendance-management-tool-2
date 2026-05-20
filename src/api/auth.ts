import type { LoginRequest, LoginResponse, SessionResponse } from '../types/auth'

function getBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL
  return typeof raw === 'string' ? raw.replace(/\/$/, '') : ''
}

function extractMessage(payload: unknown): string | undefined {
  if (payload && typeof payload === 'object' && 'message' in payload) {
    const m = (payload as { message?: unknown }).message
    if (typeof m === 'string' && m.trim()) return m
  }
  if (payload && typeof payload === 'object' && 'error' in payload) {
    const e = (payload as { error?: unknown }).error
    if (typeof e === 'string' && e.trim()) return e
  }
  return undefined
}

export async function parseErrorBody(res: Response): Promise<string> {
  const text = await res.text()
  if (!text) return res.statusText || 'Request failed'
  try {
    const json: unknown = JSON.parse(text)
    return extractMessage(json) ?? text
  } catch {
    return text
  }
}

export async function login(request: LoginRequest): Promise<LoginResponse> {
  const base = getBaseUrl()
  const res = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    credentials: 'include',
  })
  if (!res.ok) {
    const message = await parseErrorBody(res)
    throw new Error(message)
  }
  return (await res.json()) as LoginResponse
}

export async function getSession(token: string): Promise<SessionResponse> {
  const base = getBaseUrl()
  const res = await fetch(`${base}/api/auth/session`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    credentials: 'include',
  })
  if (!res.ok) {
    const message = await parseErrorBody(res)
    throw new Error(message)
  }
  return (await res.json()) as SessionResponse
}

export async function logout(token: string): Promise<void> {
  const base = getBaseUrl()
  const res = await fetch(`${base}/api/auth/logout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    credentials: 'include',
  })
  if (!res.ok && res.status !== 204) {
    const message = await parseErrorBody(res)
    throw new Error(message)
  }
}
