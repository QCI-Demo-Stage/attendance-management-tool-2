export type UserRole = "employee" | "administrator";

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface LoginCredentials {
  email: string;
  password: string;
  role: UserRole;
}

export interface LoginSuccessResponse {
  token: string;
  user: AuthUser;
}

export type LoginFailureReason =
  | "invalid_credentials"
  | "network"
  | "server"
  | "unknown";

export class AuthApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly reason: LoginFailureReason,
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}
