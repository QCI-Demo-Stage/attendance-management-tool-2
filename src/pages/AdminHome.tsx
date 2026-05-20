import { LogoutButton } from "../components/LogoutButton";
import { useAuth } from "../context/AuthContext";

export function AdminHome() {
  const { user } = useAuth();

  return (
    <main id="main-content" className="page dashboard" tabIndex={-1}>
      <header className="dashboard-header">
        <div>
          <p className="eyebrow" data-role="administrator">
            Administrator workspace
          </p>
          <h1>Administration</h1>
          <p className="lede">
            Signed in as <strong>{user?.email}</strong>
          </p>
        </div>
        <LogoutButton />
      </header>

      <section className="panel" aria-labelledby="admin-next-heading">
        <h2 id="admin-next-heading">Next steps</h2>
        <p>
          This screen confirms your administrator session. User management, monitoring, and
          reporting tools will connect here as those modules ship.
        </p>
      </section>
    </main>
  );
}
