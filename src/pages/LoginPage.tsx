import { Navigate } from 'react-router-dom'
import { LoginForm } from '../components/LoginForm'
import { SkipLink } from '../components/SkipLink'
import { useAuth } from '../context/useAuth'

export function LoginPage() {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="page page--login">
      <SkipLink />
      <header className="page__header" role="banner">
        <p className="app-brand">Attendance Management Tool 2</p>
      </header>
      <main className="page__main" id="main-content" tabIndex={-1}>
        <div className="panel panel--login">
          <h1 className="panel__title">Secure sign-in</h1>
          <LoginForm />
        </div>
      </main>
      <footer className="page__footer" role="contentinfo">
        <small>Protected access. Unauthorized use is prohibited.</small>
      </footer>
    </div>
  )
}
