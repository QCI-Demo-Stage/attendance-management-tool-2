import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export function LogoutButton() {
  const { logout, isLoading } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <button
      type="button"
      className="btn btn--secondary"
      onClick={() => void handleLogout()}
      disabled={isLoading}
      aria-busy={isLoading}
    >
      {isLoading ? 'Signing out…' : 'Sign out'}
    </button>
  )
}
