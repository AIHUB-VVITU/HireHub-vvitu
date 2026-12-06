import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { getRoleRedirectPath, resolvePostAuthPath } from '../../utils/authRedirects';

const ProtectedRoute = ({ children, role }) => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const gatedPath = resolvePostAuthPath(user, { currentPath: location.pathname });
  const onAllowedExceptionPath =
    location.pathname === gatedPath ||
    (gatedPath === '/student/profile' && location.pathname.startsWith('/student/profile')) ||
    (gatedPath === '/cdc/onboarding' &&
      (location.pathname === '/cdc/onboarding' || location.pathname === '/cds/onboarding')) ||
    (gatedPath === '/director/onboarding' && location.pathname === '/director/onboarding') ||
    (gatedPath === '/counselor/onboarding' && location.pathname === '/counselor/onboarding') ||
    (gatedPath === '/pending-approval' && location.pathname === '/pending-approval') ||
    (gatedPath === '/student/onboarding' && location.pathname === '/student/onboarding');

  // If resolver wants a different onboarding gate, force it
  const isFullyOpenDashboard =
    gatedPath === getRoleRedirectPath(user?.role) ||
    (user?.role === 'student' &&
      ['verified', 'active'].includes(String(user?.onboardingStatus || '').toLowerCase()) &&
      (user?.isOnboardingComplete || user?.isActive));

  if (!isFullyOpenDashboard && !onAllowedExceptionPath) {
    // Only redirect when still in an onboarding gate (not when already on role home)
    const gatePaths = [
      '/student/onboarding',
      '/pending-approval',
      '/student/profile',
      '/counselor/onboarding',
      '/cdc/onboarding',
      '/cds/onboarding',
      '/director/onboarding',
    ];
    if (gatePaths.includes(gatedPath) || gatedPath.startsWith('/student/profile')) {
      return <Navigate to={gatedPath} replace />;
    }
  }

  const allowedRoles = Array.isArray(role) ? role : role ? [role] : [];
  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    toast.error('You do not have permission to access that page');
    return <Navigate to={resolvePostAuthPath(user)} replace />;
  }

  return children;
};

export default ProtectedRoute;
