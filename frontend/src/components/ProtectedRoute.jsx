import { Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { getStoredSession } from "../auth";

export default function ProtectedRoute({ children, allowedRoles }) {
  const location = useLocation();
  const [session, setSession] = useState(() => getStoredSession());

  useEffect(() => {
    const sync = () => setSession(getStoredSession());
    window.addEventListener("narasi-auth-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("narasi-auth-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
