import { Navigate } from 'react-router-dom'
import { LogoutButton } from '../components/LogoutButton'
import { SkipLink } from '../components/SkipLink'
import { useAuth } from '../context/AuthContext'
import { roleLabel } from '../utils/roleLabel'

export function HomePage() {
  const { isAuthenticated, user, lastError } = useAuth()

  if (!isAuthenticated) return <Navigate to="/login" replace />

  const isAdmin = user?.role === 'administrator'

  return (
    <div className="app-shell">
      <SkipLink />
      <header className="app-header">
        <div className="app-header__brand">
          <p className="app-brand">Attendance Management Tool 2</p>
          <span
            className={`role-pill ${isAdmin ? 'role-pill--admin' : 'role-pill--employee'}`}
            aria-label={`Signed in as ${roleLabel(user!.role)}`}
          >
            {roleLabel(user!.role)}
          </span>
        </div>
        <LogoutButton className="btn-secondary" />
      </header>

      <main id="main-content" className="app-main" tabIndex={-1}>
        {lastError ? (
          <div className="form-banner form-banner--error" role="status">
            {lastError}
          </div>
        ) : null}

        {isAdmin ? (
          <section aria-labelledby="admin-heading">
            <h1 id="admin-heading">Administrator workspace</h1>
            <p>
              You are signed in with administrative privileges. User management,
              attendance oversight, and reporting tools will appear here as they
              are implemented in later stories.
            </p>
          </section>
        ) : (
          <section aria-labelledby="employee-heading">
            <h1 id="employee-heading">Employee workspace</h1>
            <p>
              You are signed in as an employee. Daily attendance marking and your
              personal history will appear here as those features are delivered.
            </p>
          </section>
        )}
      </main>
    </div>
  )
}
