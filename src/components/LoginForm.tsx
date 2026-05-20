import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import type { UserRole } from '../types/auth'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(email: string, password: string): Record<string, string> {
  const next: Record<string, string> = {}
  if (!email.trim()) {
    next.email = 'Email is required.'
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    next.email = 'Enter a valid email address.'
  }
  if (!password) {
    next.password = 'Password is required.'
  } else if (password.length < 8) {
    next.password = 'Password must be at least 8 characters.'
  }
  return next
}

export function LoginForm() {
  const formId = useId()
  const emailId = `${formId}-email`
  const passwordId = `${formId}-password`
  const roleGroupId = `${formId}-role`
  const navigate = useNavigate()
  const { login, isLoading } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<UserRole>('employee')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setFormError(null)
    const nextErrors = validate(email, password)
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return
    }
    try {
      await login(email.trim(), password, role)
      navigate('/', { replace: true })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in failed. Please try again.'
      setFormError(message)
    }
  }

  return (
    <form
      className="login-form"
      aria-label="Secure sign-in form"
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isLoading}
      aria-describedby={formError ? `${formId}-form-error` : undefined}
    >
      <fieldset className="login-form__fieldset">
        <legend className="login-form__legend">Account credentials</legend>
        <p className="login-form__intro" id={`${formId}-intro`}>
          Attendance Management Tool 2 — choose your role, then enter your credentials.
        </p>

        <div
          className="login-form__role-group"
          role="group"
          aria-labelledby={roleGroupId}
        >
          <div className="login-form__role-heading" id={roleGroupId}>
            Signing in as
          </div>
          <div className="role-cards">
            <label
              className={`role-card role-card--employee${role === 'employee' ? ' role-card--selected' : ''}`}
            >
              <input
                type="radio"
                name="user-role"
                value="employee"
                checked={role === 'employee'}
                onChange={() => setRole('employee')}
              />
              <span className="role-card__title">Employee</span>
              <span className="role-card__hint">Mark attendance and view your history</span>
            </label>
            <label
              className={`role-card role-card--admin${role === 'administrator' ? ' role-card--selected' : ''}`}
            >
              <input
                type="radio"
                name="user-role"
                value="administrator"
                checked={role === 'administrator'}
                onChange={() => setRole('administrator')}
              />
              <span className="role-card__title">Administrator</span>
              <span className="role-card__hint">Manage users, attendance, and reports</span>
            </label>
          </div>
        </div>

        <div className="field">
          <label htmlFor={emailId}>Work email</label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            spellCheck={false}
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            aria-invalid={fieldErrors.email ? true : undefined}
            aria-describedby={
              [fieldErrors.email ? `${emailId}-error` : '', `${formId}-intro`].filter(Boolean).join(' ') ||
              undefined
            }
            disabled={isLoading}
            required
          />
          {fieldErrors.email ? (
            <p className="field__error" id={`${emailId}-error`} role="alert">
              {fieldErrors.email}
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
            onChange={(ev) => setPassword(ev.target.value)}
            aria-invalid={fieldErrors.password ? true : undefined}
            aria-describedby={fieldErrors.password ? `${passwordId}-error` : undefined}
            disabled={isLoading}
            required
          />
          {fieldErrors.password ? (
            <p className="field__error" id={`${passwordId}-error`} role="alert">
              {fieldErrors.password}
            </p>
          ) : null}
        </div>
      </fieldset>

      <div className="login-form__actions">
        <button type="submit" className="btn btn--primary" disabled={isLoading}>
          {isLoading ? 'Signing in…' : 'Sign in'}
        </button>
      </div>

      <div className="live-region" aria-live="polite" aria-atomic="true">
        {formError ? (
          <p className="form-error" id={`${formId}-form-error`} role="status">
            {formError}
          </p>
        ) : null}
      </div>
    </form>
  )
}
