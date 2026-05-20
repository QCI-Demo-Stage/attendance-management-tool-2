import { type FormEvent, useId, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { roleLabel } from '../utils/roleLabel'
import type { UserRole } from '../types/auth'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateEmail(value: string): string | null {
  const v = value.trim()
  if (!v) return 'Email is required.'
  if (!EMAIL_RE.test(v)) return 'Enter a valid email address.'
  return null
}

function validatePassword(value: string): string | null {
  if (!value) return 'Password is required.'
  if (value.length < 8) return 'Password must be at least 8 characters.'
  if (!/[A-Z]/.test(value)) {
    return 'Password must include at least one uppercase letter.'
  }
  if (!/[a-z]/.test(value)) {
    return 'Password must include at least one lowercase letter.'
  }
  if (!/[0-9]/.test(value)) {
    return 'Password must include at least one digit.'
  }
  if (value !== value.trim()) {
    return 'Password must not have leading or trailing spaces.'
  }
  return null
}

export function LoginForm() {
  const { login, isSubmitting, lastError, clearError } = useAuth()
  const formId = useId()
  const emailId = `${formId}-email`
  const passwordId = `${formId}-password`
  const roleGroupId = `${formId}-role`

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<UserRole>('employee')
  const [emailError, setEmailError] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const eErr = validateEmail(email)
    const pErr = validatePassword(password)
    setEmailError(eErr)
    setPasswordError(pErr)
    if (eErr || pErr) return
    try {
      await login({ email: email.trim(), password, role })
    } catch {
      /* surfaced via lastError or API */
    }
  }

  return (
    <form
      className="login-form"
      onSubmit={(e) => void onSubmit(e)}
      noValidate
      aria-describedby={lastError ? `${formId}-form-error` : undefined}
    >
      <div className="login-form__intro">
        <h1 className="login-form__title">Sign in</h1>
        <p id={`${formId}-role-hint`} className="login-form__hint">
          Choose whether you are signing in as an employee or an administrator.
          The system applies the correct permissions after authentication.
        </p>
      </div>

      <fieldset className="login-form__fieldset" aria-labelledby={roleGroupId}>
        <legend id={roleGroupId} className="login-form__legend">
          Account type
        </legend>
        <div className="role-grid" role="radiogroup" aria-labelledby={roleGroupId}>
          <label
            className={`role-card ${role === 'employee' ? 'role-card--active' : ''}`}
          >
            <input
              type="radio"
              name="role"
              value="employee"
              checked={role === 'employee'}
              onChange={() => {
                setRole('employee')
                clearError()
              }}
            />
            <span className="role-card__label">{roleLabel('employee')}</span>
            <span className="role-card__desc">
              Mark attendance and view your own history.
            </span>
          </label>
          <label
            className={`role-card ${role === 'administrator' ? 'role-card--active' : ''}`}
          >
            <input
              type="radio"
              name="role"
              value="administrator"
              checked={role === 'administrator'}
              onChange={() => {
                setRole('administrator')
                clearError()
              }}
            />
            <span className="role-card__label">{roleLabel('administrator')}</span>
            <span className="role-card__desc">
              Manage users, attendance records, and reports.
            </span>
          </label>
        </div>
      </fieldset>

      <div className="login-form__fields">
        <div className="field">
          <label htmlFor={emailId}>Email</label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(ev) => {
              setEmail(ev.target.value)
              setEmailError(null)
              clearError()
            }}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? `${emailId}-error` : undefined}
            required
          />
          {emailError ? (
            <p id={`${emailId}-error`} className="field-error" role="alert">
              {emailError}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor={passwordId}>Password</label>
          <input
            id={passwordId}
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(ev) => {
              setPassword(ev.target.value)
              setPasswordError(null)
              clearError()
            }}
            aria-invalid={Boolean(passwordError)}
            aria-describedby={
              passwordError
                ? `${passwordId}-error`
                : `${formId}-password-hint`
            }
            required
            minLength={8}
          />
          <p id={`${formId}-password-hint`} className="field-hint">
            Use at least 8 characters with uppercase, lowercase, and a digit.
          </p>
          {passwordError ? (
            <p id={`${passwordId}-error`} className="field-error" role="alert">
              {passwordError}
            </p>
          ) : null}
        </div>
      </div>

      {lastError ? (
        <div
          id={`${formId}-form-error`}
          className="form-banner form-banner--error"
          role="alert"
          aria-live="assertive"
        >
          {lastError}
        </div>
      ) : null}

      <button type="submit" className="btn-primary" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
