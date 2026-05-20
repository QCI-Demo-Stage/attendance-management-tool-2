import { useAuth } from '../context/AuthContext'

interface LogoutButtonProps {
  className?: string
}

export function LogoutButton({ className }: LogoutButtonProps) {
  const { logout, isSubmitting } = useAuth()

  return (
    <button
      type="button"
      className={className}
      onClick={() => void logout()}
      disabled={isSubmitting}
      aria-busy={isSubmitting}
    >
      {isSubmitting ? 'Signing out…' : 'Sign out'}
    </button>
  )
}
