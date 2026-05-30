import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ProtectedRoute = ({ children, role }) => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const counselorIsActive = String(user?.onboardingStatus || '').toLowerCase() === 'active' || user?.isOnboardingComplete;
  const isCounselorOnboardingPath = location.pathname === '/counselor/onboarding';
  const isCdcOnboardingPath = location.pathname === '/cdc/onboarding' || location.pathname === '/cds/onboarding';
  const isStudentOnboardingPath = location.pathname === '/student/onboarding';
  const isStudentPendingPath = location.pathname === '/pending-approval';
  const isStudentProfilePath = location.pathname.startsWith('/student/profile');

  // Check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (user?.role === 'counselor' && !counselorIsActive && !isCounselorOnboardingPath) {
    return <Navigate to="/counselor/onboarding" replace />;
  }

  const cdcOnboarding = String(user?.onboardingStatus || '').toLowerCase();
  if (['cdc_member', 'cdc_director'].includes(user?.role) && (cdcOnboarding === 'pending_passkey_confirmation' || !user?.isOnboardingComplete || !user?.isActive) && !isCdcOnboardingPath) {
    return <Navigate to="/cdc/onboarding" replace />;
  }

  const onboarding = String(user?.onboardingStatus || '').toLowerCase();

  // Pending login approval (choose counselor or wait for approval)
  if (user?.role === 'student' && onboarding === 'pending_login_approval' && !isStudentOnboardingPath && !isStudentPendingPath) {
    return <Navigate to={user?.counselorId || user?.counselorEmail ? '/pending-approval' : '/student/onboarding'} replace />;
  }

  // Pending profile verification -> force to pending-approval page
  if (user?.role === 'student' && onboarding === 'pending_profile_verification' && !isStudentPendingPath) {
    // Allow students who received a personal-data rejection to access their profile
    // so they can edit and resubmit. This uses a lightweight flag on the stored
    // `user` object (`lastPersonalDataRejection`) which is populated when the
    // PendingApprovalPage detects a rejection and seeds the session info.
    if (isStudentProfilePath && user?.lastPersonalDataRejection) {
      // allow access to profile editing
    } else {
      return <Navigate to="/pending-approval" replace />;
    }
  }

  // Login approved -> direct to profile completion
  if (user?.role === 'student' && onboarding === 'login_approved' && !isStudentProfilePath) {
    return <Navigate to="/student/profile" replace />;
  }

  // Check if user has the required role
  const allowedRoles = Array.isArray(role) ? role : (role ? [role] : []);
  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    // Redirect to appropriate dashboard based on actual role
    const redirectPaths = {
      student: '/student/drives',
      cdc_member: '/cdc/jobs',
      cdc_director: '/director/drives',
      counselor: '/counselor/onboarding',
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
