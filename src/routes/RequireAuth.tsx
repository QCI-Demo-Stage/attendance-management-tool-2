import type { ReactElement } from "react";
import { Navigate, useLocation } from "react-router-dom";
import type { UserRole } from "../types/auth";
import { useAuth } from "../context/AuthContext";

export function RequireAuth({
  children,
  allowedRole,
}: {
  children: ReactElement;
  allowedRole: UserRole;
}) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (user.role !== allowedRole) {
    if (user.role === "administrator") {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/employee" replace />;
  }

  return children;
}
