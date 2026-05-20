import { Navigate } from "react-router-dom";
import { LoginForm } from "../components/LoginForm";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { user, status } = useAuth();

  if (user) {
    if (user.role === "administrator") return <Navigate to="/admin" replace />;
    return <Navigate to="/employee" replace />;
  }

  return (
    <main id="main-content" className="page" tabIndex={-1}>
      <header className="page-header">
        <p className="eyebrow">Attendance Management Tool 2</p>
        <h1>Sign in</h1>
        <p className="lede">
          Choose your role, then enter your credentials. The experience adapts to employees and
          administrators while keeping the same secure sign-in flow.
        </p>
      </header>

      <LoginForm />

      <p className="fine-print" role="note">
        Having trouble? Contact your workplace IT administrator.{" "}
        {status === "loading" ? <span aria-live="polite">Processing your request…</span> : null}
      </p>
    </main>
  );
}
