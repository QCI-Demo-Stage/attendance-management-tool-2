import { Navigate } from 'react-router-dom'
import { LoginForm } from '../components/LoginForm'
import { SkipLink } from '../components/SkipLink'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) return <Navigate to="/" replace />

  return (
    <div className="auth-layout">
      <SkipLink />
      <header className="auth-header">
        <p className="app-brand">Attendance Management Tool 2</p>
      </header>
      <main id="main-content" className="auth-main" tabIndex={-1}>
        <LoginForm />
      </main>
    </div>
  )
}
