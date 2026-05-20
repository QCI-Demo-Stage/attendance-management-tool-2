import { FormEvent, useId, useRef, useState } from "react";
import type { UserRole } from "../types/auth";
import { useAuth } from "../context/AuthContext";

const EMAIL_EMPTY = "Enter your work email address.";
const EMAIL_INVALID = "Enter a valid email address.";
const PASSWORD_EMPTY = "Enter your password.";
const PASSWORD_SHORT = "Password must be at least 8 characters.";

function isValidEmail(value: string): boolean {
  // Pragmatic check — backend remains authoritative.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function LoginForm() {
  const { login, status, error, clearError } = useAuth();
  const formId = useId();
  const emailId = `${formId}-email`;
  const passwordId = `${formId}-password`;
  const roleGroupId = `${formId}-role`;
  const employeeRadioId = `${formId}-role-employee`;
  const adminRadioId = `${formId}-role-admin`;
  const summaryId = `${formId}-summary`;

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [role, setRole] = useState<UserRole>("employee");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const busy = status === "loading";

  function validate(): boolean {
    const next: typeof fieldErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) next.email = EMAIL_EMPTY;
    else if (!isValidEmail(trimmedEmail)) next.email = EMAIL_INVALID;
    if (!password) next.password = PASSWORD_EMPTY;
    else if (password.length < 8) next.password = PASSWORD_SHORT;
    setFieldErrors(next);
    if (next.email) {
      emailRef.current?.focus();
      return false;
    }
    if (next.password) {
      passwordRef.current?.focus();
      return false;
    }
    return true;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    clearError();
    if (!validate()) return;
    try {
      await login({
        email: email.trim(),
        password,
        role,
      });
    } catch {
      // Error surfaced via auth context / aria-live region.
      passwordRef.current?.focus();
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} noValidate aria-describedby={error ? summaryId : undefined}>
      <div id={summaryId} className="form-summary" aria-live="polite" aria-atomic="true">
        {error ? (
          <div className="banner banner-error" role="alert">
            {error}
          </div>
        ) : null}
      </div>

      <fieldset className="role-fieldset" disabled={busy} aria-labelledby={`${roleGroupId}-legend`}>
        <legend id={`${roleGroupId}-legend`}>Sign in as</legend>
        <div className="role-options" aria-labelledby={`${roleGroupId}-legend`}>
          <label className="radio-tile" data-variant="employee" htmlFor={employeeRadioId}>
            <input
              id={employeeRadioId}
              type="radio"
              name="role"
              value="employee"
              checked={role === "employee"}
              onChange={() => setRole("employee")}
            />
            <span className="radio-copy">
              <span className="radio-title">Employee</span>
              <span className="hint">Mark attendance and view your history.</span>
            </span>
          </label>
          <label className="radio-tile" data-variant="administrator" htmlFor={adminRadioId}>
            <input
              id={adminRadioId}
              type="radio"
              name="role"
              value="administrator"
              checked={role === "administrator"}
              onChange={() => setRole("administrator")}
            />
            <span className="radio-copy">
              <span className="radio-title">Administrator</span>
              <span className="hint">Manage users, attendance, and reports.</span>
            </span>
          </label>
        </div>
      </fieldset>

      <div className="field">
        <label htmlFor={emailId}>Work email</label>
        <input
          ref={emailRef}
          id={emailId}
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          required
          value={email}
          onChange={(ev) => {
            setEmail(ev.target.value);
            if (fieldErrors.email) setFieldErrors((s) => ({ ...s, email: undefined }));
          }}
          aria-invalid={fieldErrors.email ? true : undefined}
          aria-describedby={fieldErrors.email ? `${emailId}-error` : undefined}
          disabled={busy}
        />
        {fieldErrors.email ? (
          <p id={`${emailId}-error`} className="field-error" role="alert">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor={passwordId}>Password</label>
        <input
          ref={passwordRef}
          id={passwordId}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(ev) => {
            setPassword(ev.target.value);
            if (fieldErrors.password) setFieldErrors((s) => ({ ...s, password: undefined }));
          }}
          aria-invalid={fieldErrors.password ? true : undefined}
          aria-describedby={fieldErrors.password ? `${passwordId}-error` : undefined}
          disabled={busy}
        />
        {fieldErrors.password ? (
          <p id={`${passwordId}-error`} className="field-error" role="alert">
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <button className="primary-button" type="submit" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
