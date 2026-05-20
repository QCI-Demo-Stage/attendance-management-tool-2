import type { LoginCredentials } from "@/types/auth";

export type LoginFieldErrors = Partial<
  Record<"email" | "password" | "role", string>
>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginForm(
  credentials: LoginCredentials,
): LoginFieldErrors {
  const errors: LoginFieldErrors = {};

  if (!credentials.email.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(credentials.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!credentials.password) {
    errors.password = "Password is required.";
  } else if (credentials.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  if (credentials.role !== "employee" && credentials.role !== "administrator") {
    errors.role = "Choose how you are signing in.";
  }

  return errors;
}
