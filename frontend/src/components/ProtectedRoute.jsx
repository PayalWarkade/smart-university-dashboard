import { Navigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, allowedRoles }) {
  const { session, role, loading, profileError } = useAuth();

  // Wait for authentication and profile
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7FC]">
        <LoaderCircle
          size={36}
          className="animate-spin text-[#7C5CC4]"
        />
      </div>
    );
  }

  // Check whether user is logged in
  if (!session) {
    return <Navigate to="/login" replace />;
  }

  // Reject missing or invalid profiles
  if (
    profileError ||
    !["admin", "faculty", "student"].includes(role)
  ) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Check user permissions
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

export default ProtectedRoute;