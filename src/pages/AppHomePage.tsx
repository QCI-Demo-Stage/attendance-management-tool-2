import { LogoutButton } from "@/components/auth/LogoutButton";
import { useAuth } from "@/contexts/AuthContext";
import styles from "./AppHomePage.module.css";

export function AppHomePage() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const isAdmin = user.role === "administrator";

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div>
          <p className={styles.product}>Attendance Management Tool 2</p>
          <h1 className={styles.title}>Welcome</h1>
          <p className={styles.email}>{user.email}</p>
        </div>
        <LogoutButton />
      </header>
      <main className={styles.main} id="main-content" tabIndex={-1}>
        <div
          className={isAdmin ? styles.badgeAdmin : styles.badgeEmployee}
          role="status"
          aria-label={isAdmin ? "Administrator account" : "Employee account"}
        >
          {isAdmin ? "Administrator portal" : "Employee portal"}
        </div>
        <p className={styles.lead}>
          {isAdmin
            ? "You are signed in with administrative privileges. User management, attendance oversight, and reporting tools will appear here as modules are connected."
            : "You are signed in as an employee. Daily attendance marking and your personal history will appear here as modules are connected."}
        </p>
      </main>
    </div>
  );
}
