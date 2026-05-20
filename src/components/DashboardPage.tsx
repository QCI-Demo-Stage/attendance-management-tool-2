import { LogoutControl } from "@/components/LogoutControl";
import { useAuth } from "@/hooks/useAuth";
import { roleLabel } from "@/utils/roleLabel";

export function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  const isAdmin = user.role === "administrator";

  return (
    <main className="page" id="main-content" tabIndex={-1}>
      <div className="panel">
        <header className="page-header">
          <p
            className={`role-badge ${isAdmin ? "role-badge--admin" : "role-badge--employee"}`}
            role="status"
            aria-label={
              isAdmin
                ? "Administrator portal session"
                : "Employee portal session"
            }
          >
            {isAdmin ? "Administrator portal" : "Employee portal"}
          </p>
          <h1>{isAdmin ? "Administration workspace" : "My attendance"}</h1>
          <p className="lede">
            {isAdmin
              ? "Manage users, review attendance, and run reports from this secure area."
              : "Mark attendance, review your history, and stay on top of reminders."}
          </p>
        </header>

        <section
          className="dashboard-card"
          aria-labelledby="session-heading"
        >
          <h2 id="session-heading">Session</h2>
          <p>
            You are authenticated as <strong>{roleLabel(user.role)}</strong>.
          </p>
          <LogoutControl user={user} />
        </section>
      </div>
    </main>
  );
}
