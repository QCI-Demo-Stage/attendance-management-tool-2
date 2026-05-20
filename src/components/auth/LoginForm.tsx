import { useId, useState, type FormEvent } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import type { UserRole } from "@/types/auth";
import styles from "./LoginForm.module.css";

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function LoginForm() {
  const formId = useId();
  const emailId = `${formId}-email`;
  const passwordId = `${formId}-password`;
  const errorId = `${formId}-error`;
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, error, clearError, isSubmitting } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [portal, setPortal] = useState<UserRole>("employee");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? "/app";

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!email.trim()) {
      next.email = "Email is required.";
    } else if (!isValidEmail(email)) {
      next.email = "Enter a valid email address.";
    }
    if (!password) {
      next.password = "Password is required.";
    } else if (password.length < 8) {
      next.password = "Password must be at least 8 characters.";
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    if (!validate()) return;
    try {
      await signIn({ email: email.trim(), password, portal });
      navigate(from, { replace: true });
    } catch {
      /* error surfaced via context */
    }
  };

  const describedBy = [error ? errorId : "", fieldErrors.email ? `${emailId}-err` : "", fieldErrors.password ? `${passwordId}-err` : ""]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate aria-describedby={describedBy}>
      <fieldset className={styles.roleGroup}>
        <legend id={`${formId}-role-legend`} className={styles.legend}>
          Sign in portal
        </legend>
        <p className={styles.roleHint} id={`${formId}-role-hint`}>
          Choose the portal that matches your account. The form updates labels so you can confirm before signing in.
        </p>
        <div className={styles.roleTiles}>
          <div className={`${styles.tileWrap} ${portal === "employee" ? styles.tileActiveEmployee : ""}`}>
            <input
              id={`${formId}-portal-employee`}
              type="radio"
              name="portal"
              value="employee"
              checked={portal === "employee"}
              onChange={() => setPortal("employee")}
              className={`${styles.tileInput} ${styles.tileInputEmployee}`}
            />
            <label htmlFor={`${formId}-portal-employee`} className={styles.tileLabel}>
              <span className={styles.tileTitle}>Employee</span>
              <span className={styles.tileDesc}>Mark attendance and view your history.</span>
            </label>
          </div>
          <div className={`${styles.tileWrap} ${portal === "administrator" ? styles.tileActiveAdmin : ""}`}>
            <input
              id={`${formId}-portal-admin`}
              type="radio"
              name="portal"
              value="administrator"
              checked={portal === "administrator"}
              onChange={() => setPortal("administrator")}
              className={`${styles.tileInput} ${styles.tileInputAdmin}`}
            />
            <label htmlFor={`${formId}-portal-admin`} className={styles.tileLabel}>
              <span className={styles.tileTitle}>Administrator</span>
              <span className={styles.tileDesc}>Manage users, attendance, and reports.</span>
            </label>
          </div>
        </div>
      </fieldset>

      {error ? (
        <div id={errorId} role="alert" className={styles.bannerError}>
          {error}
        </div>
      ) : null}

      <div className={styles.field}>
        <label htmlFor={emailId}>
          Work email <span className={styles.required}>(required)</span>
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          value={email}
          onChange={(ev) => {
            setEmail(ev.target.value);
            if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: "" }));
          }}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? `${emailId}-err` : `${formId}-role-hint`}
          required
        />
        {fieldErrors.email ? (
          <p id={`${emailId}-err`} role="alert" className={styles.fieldError}>
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className={styles.field}>
        <label htmlFor={passwordId}>
          Password <span className={styles.required}>(required)</span>
        </label>
        <input
          id={passwordId}
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(ev) => {
            setPassword(ev.target.value);
            if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: "" }));
          }}
          aria-invalid={Boolean(fieldErrors.password)}
          aria-describedby={fieldErrors.password ? `${passwordId}-err` : undefined}
          required
        />
        {fieldErrors.password ? (
          <p id={`${passwordId}-err`} role="alert" className={styles.fieldError}>
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <button type="submit" className={styles.submit} disabled={isSubmitting}>
        {isSubmitting ? "Signing in…" : `Sign in as ${portal === "employee" ? "employee" : "administrator"}`}
      </button>
    </form>
  );
}
