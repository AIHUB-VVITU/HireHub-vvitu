import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();

  // ❌ DO NOT check token directly here
  if (!user) {
    return <Navigate to="/student/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
