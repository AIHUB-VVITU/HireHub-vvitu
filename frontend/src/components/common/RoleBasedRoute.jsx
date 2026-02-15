import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Component to protect routes based on user role.
 * If not authenticated → redirect to "/" (landing/home), replacing history
 * If authenticated but wrong role → redirect to "/unauthorized"
 */
const RoleBasedRoute = ({ requiredRoles, children }) => {
  const { hasRole, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    // replace: true prevents back-button from showing protected page
    return <Navigate to="/" replace />;
  }

  if (!hasRole(requiredRoles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default RoleBasedRoute;
