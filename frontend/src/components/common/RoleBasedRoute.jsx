import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Component to protect routes based on user role
 * @param {string | string[]} requiredRoles - Role(s) required to access this route
 * @param {React.ReactNode} children - Component to render if authorized
 */
const RoleBasedRoute = ({ requiredRoles, children }) => {
  const { hasRole, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  if (!hasRole(requiredRoles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default RoleBasedRoute;
