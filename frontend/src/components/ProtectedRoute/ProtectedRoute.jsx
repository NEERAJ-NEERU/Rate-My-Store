import React from "react";
import { Navigate } from "react-router-dom";
import "./ProtectedRoute.css";

const ProtectedRoute = ({ children, role }) => {
  const userRole = localStorage.getItem("role");

  if (!userRole) return <Navigate to="/" />;
  if (role && userRole !== role) return <Navigate to="/unauthorized" />;

  return <div className="protected">{children}</div>;
};

export default ProtectedRoute;
