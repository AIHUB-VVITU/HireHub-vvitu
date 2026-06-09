import { useEffect } from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { decodeJWT } from '../../utils/jwtUtils';
import { getRoleRedirectPath } from '../../utils/authRedirects';

const safeParseUser = (value) => {
  if (!value) return null;

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const OAuthCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const error = searchParams.get('error');
    const accessToken = searchParams.get('access_token');
    const userParam = searchParams.get('user');
    const role = searchParams.get('role');
    const returnTo = searchParams.get('returnTo');

    if (error) {
      toast.error(`OAuth sign-in failed: ${error}`);
      navigate('/select-role', { replace: true });
      return;
    }

    if (!accessToken) {
      toast.error('OAuth sign-in did not return a token.');
      navigate('/select-role', { replace: true });
      return;
    }

    const parsedUser = safeParseUser(userParam);
    const decoded = decodeJWT(accessToken);
    const decodedUser = {
      email: decoded?.email,
      firstName: decoded?.firstName,
      lastName: decoded?.lastName,
      name: decoded?.name,
      role: decoded?.role || role,
      rollNumber: decoded?.rollNumber,
      department: decoded?.department,
      childEmail: decoded?.childEmail,
      branch: decoded?.branch,
      admissionYear: decoded?.admissionYear,
      passoutYear: decoded?.passoutYear,
      studentType: decoded?.studentType,
      counselorId: decoded?.counselorId,
      counselorEmail: decoded?.counselorEmail,
      profilePicture: decoded?.profilePicture,
      onboardingStatus: decoded?.onboardingStatus,
      isOnboardingComplete: decoded?.isOnboardingComplete,
      isActive: decoded?.isActive,
    };
    const userInfo = {
      ...decodedUser,
      ...(parsedUser || {}),
    };

    sessionStorage.setItem('access_token', accessToken);
    sessionStorage.setItem('user_info', JSON.stringify(userInfo));

    // Student onboarding flow:
    // - pending_login_approval without counselor mapping -> choose counselor first
    // - pending_login_approval with counselor mapping -> pending approval
    // - login_approved / pending_profile_verification -> profile completion
    // - verified / active -> drives
    if (userInfo?.onboardingStatus === 'pending_login_approval') {
      if (!userInfo?.counselorId && !userInfo?.counselorEmail) {
        window.location.replace('/student/onboarding');
      } else {
        window.location.replace('/pending-approval');
      }
      return;
    }

    if (userInfo?.role === 'student') {
      const statusKey = String(userInfo?.onboardingStatus || '').toLowerCase();
      if (statusKey === 'pending_profile_verification') {
        window.location.replace('/pending-approval');
        return;
      }
      if (statusKey === 'login_approved') {
        window.location.replace('/student/profile');
        return;
      }
    }

    // Counselors must complete their onboarding form before landing on approvals.
    if (
      (userInfo?.role === 'counselor' || role === 'counselor')
      && userInfo?.onboardingStatus !== 'active'
    ) {
      window.location.replace('/counselor/onboarding');
      return;
    }

    if (['cdc_member', 'cdc_director'].includes(userInfo?.role || role)) {
      const statusKey = String(userInfo?.onboardingStatus || '').toLowerCase();
      if (statusKey !== 'active' || !userInfo?.isOnboardingComplete || !userInfo?.isActive) {
        window.location.replace('/cdc/onboarding');
        return;
      }
    }

    const targetPath = returnTo || getRoleRedirectPath(userInfo?.role || role);
    window.location.replace(targetPath);
  }, [navigate, searchParams]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        bgcolor: 'background.default',
        px: 2
      }}
    >
      <Box sx={{ textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ mt: 2, fontWeight: 700 }}>
          Completing secure sign-in...
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Please wait while we redirect you to your authorized page.
        </Typography>
      </Box>
    </Box>
  );
};

export default OAuthCallbackPage;