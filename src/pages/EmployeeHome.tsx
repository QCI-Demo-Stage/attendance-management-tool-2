import { LogoutButton } from "../components/LogoutButton";
import { useAuth } from "../context/AuthContext";

export function EmployeeHome() {
  const { user } = useAuth();

  return (
    <main id="main-content" className="page dashboard" tabIndex={-1}>
      <header className="dashboard-header">
        <div>
          <p className="eyebrow" data-role="employee">
            Employee workspace
          </p>
          <h1>Welcome back</h1>
          <p className="lede">
            Signed in as <strong>{user?.email}</strong>
          </p>
        </div>
        <LogoutButton />
      </header>

      <section className="panel" aria-labelledby="employee-next-heading">
        <h2 id="employee-next-heading">Next steps</h2>
        <p>
          This screen confirms your employee session. Attendance marking and history will connect
          here as those modules ship.
        </p>
      </section>
    </main>
  );
}
