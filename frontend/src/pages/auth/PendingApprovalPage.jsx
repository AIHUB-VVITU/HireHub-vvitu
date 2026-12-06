import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Stack,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import {
  AccessTime as AccessTimeIcon,
  CheckCircleOutline as CheckCircleOutlineIcon,
  HourglassBottom as HourglassBottomIcon,
  InfoOutlined as InfoOutlinedIcon,
  LockOutlined as LockOutlinedIcon,
  Logout as LogoutIcon,
  VerifiedOutlined as VerifiedOutlinedIcon,
  PersonOutline as PersonOutlineIcon,
  School as SchoolIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { resolvePostAuthPath } from '../../utils/authRedirects';
import RoleAuthShell from '../../components/auth/RoleAuthShell';

const PendingApprovalPage = () => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { updateUser, logout } = useAuth();

  useEffect(() => {
    let mounted = true;

    const fetchStatus = async () => {
      try {
        const res = await authService.getOnboardingStatus();
        if (!mounted) return;

        const statusKey = String(res?.onboardingStatus || '').toLowerCase();
        const patch = {
          onboardingStatus: res?.onboardingStatus,
          isOnboardingComplete: Boolean(res?.isOnboardingComplete),
          isActive: Boolean(res?.isActive),
          lastLoginRejection: res?.lastLoginRejection,
          lastPersonalDataRejection: res?.lastPersonalDataRejection,
          counselorId: res?.counselorId,
          counselorEmail: res?.counselorEmail,
        };

        // Personal-data rejection → profile edit (also covers login_approved after BE reject)
        if (res?.lastPersonalDataRejection && statusKey !== 'pending_login_approval') {
          updateUser(patch);
          navigate('/student/profile', { replace: true });
          return;
        }

        if (!['pending_login_approval', 'pending_profile_verification'].includes(statusKey)) {
          updateUser(patch);

          let sessionUser = {};
          try {
            sessionUser = JSON.parse(sessionStorage.getItem('user_info') || '{}');
          } catch {
            sessionUser = {};
          }
          navigate(
            resolvePostAuthPath({ ...sessionUser, role: 'student', ...patch }),
            { replace: true }
          );
          return;
        }

        updateUser(patch);
        setStatus(res);
      } catch (err) {
        if (!mounted) return;
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('user_info');
        navigate('/select-role', { replace: true });
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 10000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [navigate, updateUser]);

  const handleLogout = () => {
    if (typeof logout === 'function') {
      logout();
    } else {
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('user_info');
    }
    navigate('/select-role');
  };

  const statusKey = String(status?.onboardingStatus || '').toLowerCase();
  const isLoginPending = statusKey === 'pending_login_approval';
  const isProfilePending = statusKey === 'pending_profile_verification';
  const loginRejection = status?.lastLoginRejection;
  const personalRejection = status?.lastPersonalDataRejection;
  const rejection = loginRejection || personalRejection;
  const needsProfileFix = Boolean(personalRejection);
  const needsOnboardingFix = Boolean(loginRejection) && !status?.counselorId && !status?.counselorEmail;
  const journeySteps = ['Login approval', 'Profile verification', 'Verified'];
  const activeStep = isLoginPending ? 0 : isProfilePending ? 1 : 2;

  const statusMeta = useMemo(() => {
    if (isLoginPending) {
      return {
        label: loginRejection ? 'Login needs attention' : 'Login approval in progress',
        title: loginRejection
          ? 'Your counselor rejected this login request'
          : 'Your counselor is reviewing your login request',
        subtitle: loginRejection
          ? 'Read the reason below, then re-select your counselor or wait for a new review.'
          : 'You can return here any time to check the latest status.',
        icon: HourglassBottomIcon,
        chipColor: loginRejection ? 'error' : 'warning',
        badge: loginRejection ? 'Rejected — fix and continue' : 'Awaiting counselor action',
        step1: 'Submitted login request',
        step2: 'Counselor review',
        step3: 'Access enabled',
        description: loginRejection
          ? 'Your login is still pending. Use the button below to continue onboarding after reading the rejection reason.'
          : 'Your account is waiting for counselor approval before full access is granted.',
      };
    }

    if (needsProfileFix) {
      return {
        label: 'Profile needs corrections',
        title: 'Counselor asked you to update your profile',
        subtitle: 'Fix the gaps listed below, then resubmit from your profile page.',
        icon: VerifiedOutlinedIcon,
        chipColor: 'error',
        badge: 'Rejected — edit profile to continue',
        step1: 'Profile submitted once',
        step2: 'Counselor found gaps',
        step3: 'Fix, resubmit, get verified',
        description:
          'Verification was not approved. Open your profile, complete the missing fields, and submit again for counselor review.',
      };
    }

    return {
      label: 'Profile verification in progress',
      title: 'Your profile is under counselor verification',
      subtitle: 'Stay on this page while your personal details are being reviewed.',
      icon: VerifiedOutlinedIcon,
      chipColor: 'info',
      badge: 'Submitted for verification',
      step1: 'Profile completed and submitted',
      step2: 'Counselor checks personal details',
      step3: 'Profile access unlocked',
      description:
        'Your personal data is in counselor review. Once verified, you continue automatically to the portal.',
    };
  }, [isLoginPending, needsProfileFix, loginRejection]);

  const logoutBtn = (
    <Button
      size="small"
      startIcon={<LogoutIcon sx={{ fontSize: 16 }} />}
      onClick={handleLogout}
      sx={{ textTransform: 'none', fontWeight: 600 }}
    >
      Logout
    </Button>
  );

  if (loading) {
    return (
      <RoleAuthShell
        accent="#0d7377"
        badge="Student"
        BadgeIcon={SchoolIcon}
        title="Checking approval status"
        subtitle="We’re loading your current onboarding state."
        showBack={false}
        wide
        topRight={logoutBtn}
      >
        <Stack alignItems="center" spacing={1.5} sx={{ py: 2 }}>
          <CircularProgress size={32} />
          <Typography variant="body2" color="text.secondary">
            Checking approval status…
          </Typography>
        </Stack>
      </RoleAuthShell>
    );
  }

  if (
    !status ||
    !['pending_login_approval', 'pending_profile_verification'].includes(
      String(status.onboardingStatus || '').toLowerCase()
    )
  ) {
    return null;
  }

  return (
    <RoleAuthShell
      accent="#0d7377"
      badge="Student"
      BadgeIcon={SchoolIcon}
      title={statusMeta.title}
      subtitle={statusMeta.subtitle}
      showBack={false}
      wide
      topRight={logoutBtn}
    >
      <Stack spacing={2.5}>
        <Chip
          label={statusMeta.label}
          size="small"
          color={statusMeta.chipColor}
          sx={{ alignSelf: 'flex-start', fontWeight: 700 }}
        />

        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5 }}>
            Your onboarding journey
          </Typography>
          <Stepper activeStep={activeStep} alternativeLabel>
            {journeySteps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {rejection?.rejectionReason && (
          <Alert severity="error">
            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
              Rejection reason
            </Typography>
            <Typography variant="body2">{rejection.rejectionReason}</Typography>
          </Alert>
        )}

        {(needsProfileFix || needsOnboardingFix || loginRejection) && (
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
            {needsProfileFix && (
              <Button
                variant="contained"
                size="large"
                startIcon={<EditIcon />}
                onClick={() => navigate('/student/profile', { replace: true })}
              >
                Fix profile & resubmit
              </Button>
            )}
            {(needsOnboardingFix || (loginRejection && !needsProfileFix)) && (
              <Button
                variant="contained"
                size="large"
                startIcon={<EditIcon />}
                onClick={() =>
                  navigate(
                    needsOnboardingFix ? '/student/onboarding' : '/pending-approval',
                    { replace: true }
                  )
                }
              >
                {needsOnboardingFix ? 'Re-select counselor' : 'Continue'}
              </Button>
            )}
          </Stack>
        )}

        <Box>
          <Chip label={statusMeta.badge} size="small" sx={{ mb: 1.5, fontWeight: 700 }} />
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            {statusMeta.description}
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <List dense>
            <ListItem>
              <ListItemIcon>
                <CheckCircleOutlineIcon color="success" />
              </ListItemIcon>
              <ListItemText primary={statusMeta.step1} />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <AccessTimeIcon color="warning" />
              </ListItemIcon>
              <ListItemText primary={statusMeta.step2} />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <LockOutlinedIcon color="disabled" />
              </ListItemIcon>
              <ListItemText primary={statusMeta.step3} />
            </ListItem>
          </List>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}
          >
            <InfoOutlinedIcon sx={{ fontSize: 16 }} />
            {needsProfileFix
              ? 'After you fix and resubmit, you will return here until the counselor approves.'
              : 'This page refreshes every 10 seconds. When approved, you continue without signing out.'}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} alignItems="center">
          <PersonOutlineIcon color="primary" />
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
              What happens next
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {needsProfileFix
                ? 'Open Complete Profile, fill Phone / Resume / Skills (and any other gaps), then Submit for Verification again.'
                : isLoginPending
                  ? 'After login approval you will complete your placement profile, then submit it for personal-data verification.'
                  : 'After profile verification you unlock drives and applications.'}
            </Typography>
          </Box>
        </Stack>
      </Stack>
    </RoleAuthShell>
  );
};

export default PendingApprovalPage;
