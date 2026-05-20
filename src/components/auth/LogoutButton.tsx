import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import styles from "./LogoutButton.module.css";

interface LogoutButtonProps {
  className?: string;
}

export function LogoutButton({ className }: LogoutButtonProps) {
  const { signOut, isSubmitting } = useAuth();
  const navigate = useNavigate();

  const handleClick = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <button
      type="button"
      className={[styles.btn, className].filter(Boolean).join(" ")}
      onClick={() => void handleClick()}
      disabled={isSubmitting}
      aria-busy={isSubmitting}
    >
      {isSubmitting ? "Signing out…" : "Sign out"}
    </button>
  );
}
