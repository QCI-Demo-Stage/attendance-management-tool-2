export type UserRole = 'employee' | 'administrator'

export interface AuthUser {
  id: string
  email: string
  role: UserRole
  displayName?: string
}

export interface LoginRequest {
  email: string
  password: string
  role: UserRole
}

export interface LoginResponse {
  token: string
  user: AuthUser
}

export interface SessionResponse {
  user: AuthUser
}
