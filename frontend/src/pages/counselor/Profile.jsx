import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Grid,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import {
  Badge as BadgeIcon,
  Email as EmailIcon,
  EventAvailable as EventAvailableIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Work as WorkIcon,
  VerifiedUser as VerifiedUserIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import {
  elevatedSurfaceStyle,
  heroSectionStyle,
  pageBackgroundStyle,
  interactiveLiftStyle,
} from '../../theme/designSystem';

const InfoRow = ({ icon: Icon, label, value }) => {
  if (!value) return null;

  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
      <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.light', color: 'primary.main' }}>
        <Icon fontSize="small" />
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" display="block">
          {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
          {value}
        </Typography>
      </Box>
    </Box>
  );
};

const StatCard = ({ icon: Icon, label, value, theme }) => (
  <Card
    elevation={0}
    sx={{
      ...elevatedSurfaceStyle(theme),
      ...interactiveLiftStyle(theme),
      height: '100%',
    }}
  >
    <CardContent sx={{ p: 2.25, '&:last-child': { pb: 2.25 } }}>
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Avatar sx={{ bgcolor: 'primary.main', color: '#fff', width: 42, height: 42 }}>
          <Icon fontSize="small" />
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="caption" color="text.secondary" display="block">
            {label}
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
            {value}
          </Typography>
        </Box>
      </Stack>
    </CardContent>
  </Card>
);

const Profile = () => {
  const theme = useTheme();
  const { user } = useAuth();
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    authService.getCounselorOnboardingStatus()
      .then((res) => {
        if (!mounted) return;
        setStatus(res);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err?.message || 'Unable to load counselor profile');
      });

    return () => {
      mounted = false;
    };
  }, []);

  const displayName = useMemo(
    () => status?.name || user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Counselor',
    [status?.name, user]
  );

  const initials = useMemo(() => {
    const parts = displayName.split(' ').filter(Boolean);
    if (!parts.length) return 'C';
    return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('');
  }, [displayName]);

  const profilePicture =
    status?.profilePicture ||
    status?.profilePictureUrl ||
    user?.profilePicture ||
    user?.photoUrl ||
    user?.avatar ||
    '';

  const branch = status?.branch || user?.branch || user?.department || 'Not assigned';
  const title = status?.title || user?.title || 'Counselor';
  const designation = status?.designation || user?.designation || 'Counselor';
  const collegeEmail = status?.collegeEmail || user?.collegeEmail || user?.email || 'No email available';
  const phone = status?.phone || user?.phone || 'Not added';
  const onboardingStatus = String(status?.onboardingStatus || user?.onboardingStatus || 'active');
  const statusLabel = onboardingStatus.replace(/_/g, ' ');

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      <Container maxWidth="lg" sx={{ py: { xs: 2, md: 3 } }}>
        <Box sx={{ ...heroSectionStyle(theme), mb: 3 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2.5} alignItems={{ xs: 'flex-start', md: 'center' }}>
            <Avatar
              src={profilePicture}
              alt={displayName}
              sx={{ width: 92, height: 92, border: '3px solid rgba(255,255,255,0.28)', boxShadow: 8, bgcolor: 'rgba(255,255,255,0.18)' }}
            >
              {initials}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.8)', letterSpacing: 1.2 }}>
                Counselor Profile
              </Typography>
              <Typography variant="h4" sx={{ color: '#fff', fontWeight: 900, lineHeight: 1.05, mb: 0.75 }}>
                {displayName}
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)', maxWidth: 760 }}>
                Your account, identity, and counseling access at a glance.
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: 'wrap', rowGap: 1 }}>
                <Chip label={user?.role || 'counselor'} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff', fontWeight: 700 }} />
                <Chip label={statusLabel} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: '#fff', fontWeight: 700 }} />
                <Chip label={branch} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: '#fff', fontWeight: 700 }} />
              </Stack>
            </Box>
          </Stack>
        </Box>

        {error && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card elevation={0} sx={{ ...elevatedSurfaceStyle(theme), ...interactiveLiftStyle(theme), height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Stack spacing={2.2}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      Identity
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Primary counselor account details.
                    </Typography>
                  </Box>
                  <Divider />
                  <InfoRow icon={BadgeIcon} label="Title" value={title} />
                  <InfoRow icon={WorkIcon} label="Department / Branch" value={branch} />
                  <InfoRow icon={VerifiedUserIcon} label="Designation" value={designation} />
                  <InfoRow icon={EmailIcon} label="College Email" value={collegeEmail} />
                  <InfoRow icon={PhoneIcon} label="Phone" value={phone} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={8}>
            <Stack spacing={3}>
              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={4}>
                  <StatCard icon={PersonIcon} label="Profile" value="Active" theme={theme} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <StatCard icon={EventAvailableIcon} label="Access" value={status?.isActive ? 'Enabled' : 'Pending'} theme={theme} />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <StatCard icon={VerifiedUserIcon} label="Onboarding" value={status?.isOnboardingComplete ? 'Complete' : 'In progress'} theme={theme} />
                </Grid>
              </Grid>

              <Card elevation={0} sx={{ ...elevatedSurfaceStyle(theme), ...interactiveLiftStyle(theme) }}>
                <CardContent sx={{ p: 3 }}>
                  <Stack spacing={2.5}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 800 }}>
                        Access Snapshot
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        What the platform currently knows about your counselor account.
                      </Typography>
                    </Box>
                    <Divider />
                    <Grid container spacing={2.5}>
                      <Grid item xs={12} sm={6}>
                        <InfoRow icon={PersonIcon} label="Display Name" value={displayName} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <InfoRow icon={EmailIcon} label="Login Email" value={user?.email || collegeEmail} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <InfoRow icon={WorkIcon} label="Branch" value={branch} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <InfoRow icon={BadgeIcon} label="Designation" value={designation} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <InfoRow icon={VerifiedUserIcon} label="Status" value={statusLabel} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <InfoRow icon={PhoneIcon} label="Phone" value={phone} />
                      </Grid>
                    </Grid>
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Profile;
