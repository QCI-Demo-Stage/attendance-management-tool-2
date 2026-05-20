import type { AuthUser } from "@/types/auth";
import { useAuth } from "@/hooks/useAuth";
import { roleLabel } from "@/utils/roleLabel";

export function LogoutControl({ user }: { user: AuthUser }) {
  const { logout, isSubmitting } = useAuth();

  return (
    <div className="logout-control">
      <p className="logout-control__meta" data-testid="signed-in-as">
        Signed in as <strong>{user.email}</strong> ({roleLabel(user.role)})
      </p>
      <button
        type="button"
        className="button button--secondary"
        onClick={() => {
          void logout();
        }}
        disabled={isSubmitting}
        aria-busy={isSubmitting}
      >
        Sign out
      </button>
    </div>
  );
}
