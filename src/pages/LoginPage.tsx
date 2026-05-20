import { LoginForm } from "@/components/auth/LoginForm";
import styles from "./LoginPage.module.css";

export function LoginPage() {
  return (
    <div className={styles.page}>
      <a href="#login-main" className="sr-only">
        Skip to sign-in form
      </a>
      <main id="login-main" className={styles.main} tabIndex={-1}>
        <header className={styles.header}>
          <p className={styles.product}>Attendance Management Tool 2</p>
          <h1 className={styles.title}>Sign in</h1>
          <p className={styles.subtitle}>
            Secure access for employees and administrators. Use the portal selector to match your role before entering
            credentials.
          </p>
        </header>
        <LoginForm />
      </main>
    </div>
  );
}
