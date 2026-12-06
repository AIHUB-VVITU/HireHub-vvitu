/**
 * Role home dashboards (fully onboarded).
 */
export const getRoleRedirectPath = (role) => {
  const redirectPaths = {
    student: '/student/drives',
    cdc_member: '/cdc/jobs',
    cdc_director: '/director/drives',
    hod: '/hod/dashboard',
    counselor: '/counselor/approvals',
    parent: '/parent/dashboard',
    alumni: '/alumni/dashboard',
  };

  return redirectPaths[role] || '/';
};

/**
 * Single post-auth / onboarding gate path resolver (O-18).
 * Used by OAuth callback, ProtectedRoute, PublicRoute, PendingApprovalPage.
 */
export const resolvePostAuthPath = (user, options = {}) => {
  const { returnTo, currentPath } = options;
  const role = user?.role;
  const status = String(user?.onboardingStatus || '').toLowerCase();
  const hasCounselor = Boolean(user?.counselorId || user?.counselorEmail);
  const onboardingComplete = Boolean(user?.isOnboardingComplete);
  const isActive = Boolean(user?.isActive);

  if (!role) {
    return returnTo || '/';
  }

  if (role === 'student') {
    if (status === 'pending_login_approval') {
      return hasCounselor ? '/pending-approval' : '/student/onboarding';
    }
    if (status === 'pending_profile_verification') {
      // After counselor rejects personal data, student must edit profile then resubmit
      if (user?.lastPersonalDataRejection) {
        return '/student/profile';
      }
      return '/pending-approval';
    }
    if (status === 'login_approved') {
      return '/student/profile';
    }
    if (status === 'verified' || status === 'active' || (onboardingComplete && isActive)) {
      return returnTo || getRoleRedirectPath('student');
    }
    return returnTo || getRoleRedirectPath('student');
  }

  if (role === 'counselor') {
    const counselorReady = status === 'active' || onboardingComplete;
    if (!counselorReady) {
      return '/counselor/onboarding';
    }
    return returnTo || getRoleRedirectPath('counselor');
  }

  if (role === 'cdc_member' || role === 'cdc_director') {
    const cdcReady =
      status === 'active' && onboardingComplete && isActive;
    if (!cdcReady) {
      return role === 'cdc_director' ? '/director/onboarding' : '/cdc/onboarding';
    }
    return returnTo || getRoleRedirectPath(role);
  }

  return returnTo || getRoleRedirectPath(role);
};

/** Statuses where counselor remapping is locked (unless login was rejected). */
export const COUNSELOR_LOCK_STATUSES = [
  'pending_login_approval',
  'login_approved',
  'pending_profile_verification',
];

export const isCounselorSelectionLocked = (user) => {
  if (!user || user.role !== 'student') return false;
  const status = String(user.onboardingStatus || '').toLowerCase();
  const hasCounselor = Boolean(user.counselorId || user.counselorEmail);
  if (!hasCounselor) return false;
  if (user.lastLoginRejection) return false;
  return COUNSELOR_LOCK_STATUSES.includes(status);
};
