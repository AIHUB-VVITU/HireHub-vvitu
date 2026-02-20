import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ProtectedRoute = ({ children, role }) => {
  const { user, isAuthenticated } = useAuth();

  // Check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Check if user has the required role
  if (role && user?.role !== role) {
    // Redirect to appropriate dashboard based on actual role
    const redirectPaths = {
      student: '/student/dashboard',
      cdc_member: '/cdc/dashboard'
    };
    
    const correctPath = redirectPaths[user.role];
    if (correctPath) {
      toast.error('You do not have permission to access that page');
      return <Navigate to={correctPath} replace />;
    }
    
    // If role not recognized, logout
    toast.error('Invalid user role');
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
