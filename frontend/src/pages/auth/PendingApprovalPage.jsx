import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Paper,
  Container,
  Stack,
  Chip,
  Divider,
  Avatar,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  useTheme,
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
} from '@mui/icons-material';
import { authService } from '../../services/authService';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/common/Footer';
import { pageBackgroundStyle, elevatedSurfaceStyle, heroSectionStyle } from '../../theme/designSystem';

const PendingApprovalPage = () => {
  const theme = useTheme();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;

    const fetchStatus = async () => {
      try {
        const res = await authService.getOnboardingStatus();
        if (!mounted) return;
        setStatus(res);

        // Allow this page to show for either login approval or personal-data verification
        const statusKey = String(res?.onboardingStatus || '').toLowerCase();
        if (!['pending_login_approval', 'pending_profile_verification'].includes(statusKey)) {
          sessionStorage.removeItem('access_token');
          sessionStorage.removeItem('user_info');
          navigate('/select-role', { replace: true });
        }
      } catch (err) {
        if (!mounted) return;
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('user_info');
        navigate('/select-role', { replace: true });
      } finally {
        if (mounted) setLoading(false);
      }
    };

    // initial fetch
    fetchStatus();

    // Poll every 10s for status updates
    const interval = setInterval(fetchStatus, 10000);

    return () => { mounted = false; clearInterval(interval); };
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user_info');
    navigate('/select-role');
  };

  const statusKey = String(status?.onboardingStatus || '').toLowerCase();
  const isLoginPending = statusKey === 'pending_login_approval';
  const isProfilePending = statusKey === 'pending_profile_verification';
  const rejection = status?.lastLoginRejection || status?.lastPersonalDataRejection;

  const statusMeta = useMemo(() => {
    if (isLoginPending) {
      return {
        label: 'Login approval in progress',
        title: 'Your counselor is reviewing your login request',
        subtitle: 'You can return here any time to check the latest status.',
        icon: HourglassBottomIcon,
        chipColor: 'warning',
        badge: 'Awaiting counselor action',
        step1: 'Submitted login request',
        step2: 'Counselor review',
        step3: 'Access enabled',
        description: 'Your account is waiting for counselor approval before full access is granted.',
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
      description: 'Your personal data is in counselor review. Once verified, your profile flow continues automatically.',
    };
  }, [isLoginPending, isProfilePending]);

  const StatusIcon = statusMeta.icon;

  if (loading) return (
    <Box sx={{ ...pageBackgroundStyle(theme), minHeight: '100vh' }}>
      <Navbar />
      <Container maxWidth="md" sx={{ pt: { xs: 12, md: 14 }, pb: 10 }}>
        <Paper sx={{ ...elevatedSurfaceStyle(theme), p: { xs: 3, md: 4 }, borderRadius: 4, textAlign: 'center' }}>
          <CircularProgress />
          <Typography variant="h6" sx={{ mt: 2, fontWeight: 800 }}>
            Checking approval status
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
            We’re loading your current onboarding state.
          </Typography>
        </Paper>
      </Container>
      <Footer />
    </Box>
  );

  if (!status || !['pending_login_approval', 'pending_profile_verification'].includes(String(status.onboardingStatus || '').toLowerCase())) {
    return null;
  }

  return (
    <Box sx={{ ...pageBackgroundStyle(theme), minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <Box sx={{ flex: 1, pt: { xs: 11, md: 13 }, pb: { xs: 10, md: 12 } }}>
        <Container maxWidth="lg">
          <Box sx={{ ...heroSectionStyle(theme), mb: 3 }}>
            <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" sx={{ position: 'relative', zIndex: 1 }}>
              <Avatar sx={{ width: 72, height: 72, bgcolor: 'rgba(255,255,255,0.16)', color: '#fff' }}>
                <StatusIcon sx={{ fontSize: 36 }} />
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Chip
                  label={statusMeta.label}
                  size="small"
                  color={statusMeta.chipColor}
                  sx={{ mb: 1, fontWeight: 700 }}
                />
                <Typography variant="h4" sx={{ color: '#fff', fontWeight: 900, lineHeight: 1.1 }}>
                  {statusMeta.title}
                </Typography>
                <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)', mt: 0.75, maxWidth: 760 }}>
                  {statusMeta.subtitle}
                </Typography>
              </Box>
            </Stack>
          </Box>

          <Paper sx={{ ...elevatedSurfaceStyle(theme), borderRadius: 4, overflow: 'hidden' }}>
            <Box sx={{ p: { xs: 2.5, md: 4 } }}>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ xs: 'flex-start', md: 'center' }} justifyContent="space-between">
                <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
                  <Chip
                    icon={<AccessTimeIcon />}
                    label={statusMeta.badge}
                    color={isLoginPending ? 'warning' : 'info'}
                    variant="outlined"
                    sx={{ fontWeight: 700 }}
                  />
                  <Chip
                    icon={<LockOutlinedIcon />}
                    label="Access temporarily limited"
                    variant="outlined"
                    sx={{ fontWeight: 700 }}
                  />
                </Stack>

                <Button variant="outlined" color="inherit" startIcon={<LogoutIcon />} onClick={handleLogout}>
                  Log out
                </Button>
              </Stack>

              <Typography variant="h5" sx={{ mt: 2.5, fontWeight: 900 }}>
                {isLoginPending ? 'Login approval pending' : 'Personal data verification pending'}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mt: 1.25, maxWidth: 840, lineHeight: 1.8 }}>
                {statusMeta.description}
              </Typography>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                sx={{ mt: 2.5 }}
                useFlexGap
                flexWrap="wrap"
              >
                {rejection && (
                  <Alert severity="warning" sx={{ width: '100%', borderRadius: 3 }} icon={<InfoOutlinedIcon />}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      Rejection reason provided by counselor
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      {rejection.rejectionReason || rejection.reason || 'No reason provided'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                      Reviewed by {rejection.rejectedBy || rejection.by || 'counselor'} on {rejection.rejectedAt ? new Date(rejection.rejectedAt).toLocaleString() : 'unknown date'}
                    </Typography>
                  </Alert>
                )}
              </Stack>

              <Divider sx={{ my: 3 }} />

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
                {[
                  { title: statusMeta.step1, helper: isLoginPending ? 'Your request has been received.' : 'Your profile submission is complete.', icon: CheckCircleOutlineIcon, done: true },
                  { title: statusMeta.step2, helper: 'A counselor is reviewing the submission.', icon: AccessTimeIcon, done: false },
                  { title: statusMeta.step3, helper: 'Access unlocks once approved.', icon: VerifiedOutlinedIcon, done: false },
                ].map((item, index) => (
                  <Paper
                    key={item.title}
                    variant="outlined"
                    sx={{
                      p: 2.25,
                      borderRadius: 3,
                      bgcolor: item.done ? (theme.palette.mode === 'dark' ? 'rgba(96,165,250,0.08)' : 'rgba(27,54,93,0.04)') : 'background.paper',
                    }}
                  >
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <Avatar sx={{ width: 38, height: 38, bgcolor: item.done ? 'success.main' : 'primary.main' }}>
                        <item.icon sx={{ fontSize: 20 }} />
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                          Step {index + 1}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {item.title}
                        </Typography>
                      </Box>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1.25, lineHeight: 1.6 }}>
                      {item.helper}
                    </Typography>
                  </Paper>
                ))}
              </Box>

              <Divider sx={{ my: 3 }} />

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.15fr 0.85fr' }, gap: 2.5 }}>
                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, bgcolor: 'background.paper' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1.25 }}>
                    What happens next
                  </Typography>
                  <List disablePadding>
                    {[
                      'Your submission stays queued until the counselor completes review.',
                      'If the counselor rejects the profile, you will see the reason here and can edit your details.',
                      'Once approved, the app will move you forward automatically without extra steps.',
                    ].map((item) => (
                      <ListItem key={item} disableGutters sx={{ alignItems: 'flex-start', py: 0.5 }}>
                        <ListItemIcon sx={{ minWidth: 34, mt: 0.4 }}>
                          <CheckCircleOutlineIcon color="primary" fontSize="small" />
                        </ListItemIcon>
                        <ListItemText
                          primary={item}
                          primaryTypographyProps={{ variant: 'body2', sx: { lineHeight: 1.7, color: 'text.primary' } }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Paper>

                <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, bgcolor: 'background.paper' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1.25 }}>
                    Quick actions
                  </Typography>
                  <Stack spacing={1.2}>
                    {rejection && (
                      <Button
                        fullWidth
                        variant="contained"
                        color="secondary"
                        onClick={() => {
                          try {
                            const stored = JSON.parse(sessionStorage.getItem('user_info') || '{}');
                            stored.lastPersonalDataRejection = rejection;
                            sessionStorage.setItem('user_info', JSON.stringify(stored));
                          } catch (err) {
                            // ignore
                          }
                          navigate('/student/profile');
                        }}
                      >
                        Edit details & Resubmit
                      </Button>
                    )}
                    <Button fullWidth variant="outlined" onClick={() => navigate('/select-role')}>
                      Sign in as different user
                    </Button>
                    <Button fullWidth variant="text" onClick={handleLogout}>
                      Log out
                    </Button>
                  </Stack>
                </Paper>
              </Box>
            </Box>
          </Paper>
        </Container>
      </Box>

      <Footer />
    </Box>
  );
};

export default PendingApprovalPage;
