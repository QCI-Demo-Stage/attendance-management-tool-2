import { useAuth } from "../context/AuthContext";

export interface LogoutButtonProps {
  /** Visible label; defaults to “Sign out”. */
  label?: string;
}

export function LogoutButton({ label = "Sign out" }: LogoutButtonProps) {
  const { logout, status } = useAuth();
  const busy = status === "loading";

  return (
    <button
      type="button"
      className="ghost-button"
      onClick={() => {
        void logout();
      }}
      disabled={busy}
      aria-busy={busy}
    >
      {busy ? "Signing out…" : label}
    </button>
  );
}
