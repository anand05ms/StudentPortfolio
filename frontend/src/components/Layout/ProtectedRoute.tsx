import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

type Role = "STUDENT" | "FACULTY" | "ADMIN";

interface ProtectedRouteProps {
  children: React.JSX.Element;
  allowedRoles: Role[];
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (!allowedRoles.includes(user.role))
    return <Navigate to="/not-authorized" replace />;

  return children;
};

export default ProtectedRoute;
