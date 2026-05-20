import { Navigate } from 'react-router-dom'
import { SkipLink } from '../components/SkipLink'
import { LogoutButton } from '../components/LogoutButton'
import { useAuth } from '../context/useAuth'

function roleLabel(role: string) {
  return role === 'administrator' ? 'Administrator portal' : 'Employee portal'
}

export function DashboardPage() {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const isAdmin = user.role === 'administrator'

  return (
    <div className="page page--dashboard">
      <SkipLink />
      <header className="page__header page__header--split" role="banner">
        <div>
          <p className="app-brand">Attendance Management Tool 2</p>
          <p className="user-greeting" id="user-greeting">
            Signed in as <strong>{user.displayName || user.email}</strong>
          </p>
        </div>
        <div className="header-actions">
          <span
            className={`role-badge ${isAdmin ? 'role-badge--admin' : 'role-badge--employee'}`}
            role="status"
            aria-label={roleLabel(user.role)}
          >
            {roleLabel(user.role)}
          </span>
          <LogoutButton />
        </div>
      </header>
      <main className="page__main" id="main-content" tabIndex={-1}>
        <section className="panel" aria-labelledby="dashboard-heading">
          <h1 className="panel__title" id="dashboard-heading">
            {isAdmin ? 'Administration home' : 'Your workspace'}
          </h1>
          {isAdmin ? (
            <p>
              Use the navigation (coming soon) to manage users, review attendance, and export
              reports. This screen confirms you are authenticated as an{' '}
              <strong>administrator</strong>.
            </p>
          ) : (
            <p>
              Mark today&apos;s attendance and review your history from here once additional modules
              are connected. You are signed in as an <strong>employee</strong>.
            </p>
          )}
        </section>
      </main>
    </div>
  )
}
