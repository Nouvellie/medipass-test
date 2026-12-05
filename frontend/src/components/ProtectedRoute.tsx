import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { UserRole } from "../types/license";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

// Protege vistas verificando sesión activa y permisos por rol
export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, token } = useAuth();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Impide que un usuario sin el rol requerido acceda por URL directa
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/licenses" replace />;
  }

  return <>{children}</>;
}