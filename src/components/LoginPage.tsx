import type { UserRole } from "@/types/auth";
import { useAuth } from "@/hooks/useAuth";
import type { FormEvent } from "react";
import { useId, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { validateLoginForm } from "@/utils/loginValidation";
import type { LoginFieldErrors } from "@/utils/loginValidation";

export function LoginPage() {
  const { login, isSubmitting, serverMessage, dismissServerMessage } =
    useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname ?? "/dashboard";

  const formId = useId();
  const emailId = `${formId}-email`;
  const passwordId = `${formId}-password`;
  const roleGroupId = `${formId}-role`;
  const roleLegendId = `${formId}-role-legend`;
  const errorSummaryId = `${formId}-errors`;

  const [role, setRole] = useState<UserRole>("employee");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});

  const emailErrorId = `${emailId}-error`;
  const passwordErrorId = `${passwordId}-error`;
  const roleErrorId = `${roleGroupId}-error`;

  const hasFieldErrors = useMemo(
    () => Object.keys(fieldErrors).length > 0,
    [fieldErrors],
  );

  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  const portalHeading =
    role === "administrator"
      ? "Administrator sign-in"
      : "Employee sign-in";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    dismissServerMessage();

    const nextErrors = validateLoginForm({ email, password, role });
    setFieldErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.email) emailInputRef.current?.focus();
      else if (nextErrors.password) passwordInputRef.current?.focus();
      return;
    }

    try {
      await login({ email, password, role });
      navigate(fromPath, { replace: true });
    } catch {
      // Errors are surfaced through `serverMessage` in context.
    }
  }

  return (
    <main className="page page--center" id="main-content" tabIndex={-1}>
      <div className="panel panel--narrow">
        <header className="page-header">
          <h1>{portalHeading}</h1>
          <p className="lede">
            Choose your portal, then enter your work email and password. This
            session stays in this browser tab until you sign out.
          </p>
        </header>

        {(hasFieldErrors || serverMessage) && (
          <div
            id={errorSummaryId}
            className="alert alert--error"
            role="alert"
            aria-live="polite"
            tabIndex={-1}
          >
            <h2 className="alert__title">There is a problem</h2>
            {serverMessage ? <p>{serverMessage}</p> : null}
            {hasFieldErrors ? (
              <ul className="alert__list">
                {fieldErrors.role ? (
                  <li>
                    <a href={`#${roleGroupId}`}>{fieldErrors.role}</a>
                  </li>
                ) : null}
                {fieldErrors.email ? (
                  <li>
                    <a href={`#${emailId}`}>{fieldErrors.email}</a>
                  </li>
                ) : null}
                {fieldErrors.password ? (
                  <li>
                    <a href={`#${passwordId}`}>{fieldErrors.password}</a>
                  </li>
                ) : null}
              </ul>
            ) : null}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <fieldset
            className="fieldset"
            aria-describedby={fieldErrors.role ? roleErrorId : undefined}
          >
            <legend id={roleLegendId}>Portal</legend>
            <p id={`${roleGroupId}-hint`} className="hint">
              Select the portal that matches your role so we route you to the
              correct tools after sign-in.
            </p>
            <div
              id={roleGroupId}
              className="segmented"
              role="radiogroup"
              aria-labelledby={roleLegendId}
              aria-describedby={`${roleGroupId}-hint`}
            >
              <label className="segmented__option">
                <input
                  type="radio"
                  name="role"
                  value="employee"
                  checked={role === "employee"}
                  onChange={() => {
                    setRole("employee");
                    dismissServerMessage();
                  }}
                />
                <span>Employee</span>
              </label>
              <label className="segmented__option">
                <input
                  type="radio"
                  name="role"
                  value="administrator"
                  checked={role === "administrator"}
                  onChange={() => {
                    setRole("administrator");
                    dismissServerMessage();
                  }}
                />
                <span>Administrator</span>
              </label>
            </div>
            {fieldErrors.role ? (
              <p className="field-error" id={roleErrorId} role="status">
                {fieldErrors.role}
              </p>
            ) : null}
          </fieldset>

          <div className="field">
            <label htmlFor={emailId}>Work email</label>
            <input
              ref={emailInputRef}
              id={emailId}
              name="email"
              type="email"
              autoComplete="username"
              inputMode="email"
              spellCheck={false}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                dismissServerMessage();
              }}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? emailErrorId : undefined}
              required
            />
            {fieldErrors.email ? (
              <p className="field-error" id={emailErrorId} role="status">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div className="field">
            <label htmlFor={passwordId}>Password</label>
            <input
              ref={passwordInputRef}
              id={passwordId}
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                dismissServerMessage();
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? passwordErrorId : undefined
              }
              required
            />
            {fieldErrors.password ? (
              <p className="field-error" id={passwordErrorId} role="status">
                {fieldErrors.password}
              </p>
            ) : null}
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="button button--primary"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? "Signing in…" : "Sign in"}
            </button>
          </div>

          <p className="fineprint" role="note">
            {role === "administrator"
              ? "Administrator accounts are provisioned by your organization. Employees should use the employee portal."
              : "If you were invited as an administrator, switch to the administrator portal before signing in."}
          </p>
        </form>

        <section className="login-meta" aria-label="Accessibility assistance">
          <h2 className="visually-hidden">Accessibility assistance</h2>
          <p>
            Keyboard tip: use <kbd>Tab</kbd> to move between fields. Error
            messages appear above the form and link to the relevant field.
          </p>
        </section>
      </div>
    </main>
  );
}
