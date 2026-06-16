import { useMemo } from 'react';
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
  CircularProgress,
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
import { elevatedSurfaceStyle, heroSectionStyle, pageBackgroundStyle, interactiveLiftStyle } from '../../theme/designSystem';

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

const CompactRoleProfile = ({
  roleLabel,
  roleTitle,
  roleSubtitle,
  profile,
  user,
  error,
  isLoading,
}) => {
  const theme = useTheme();

  if (isLoading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: pageBackgroundStyle(theme).bgcolor }}>
        <Stack spacing={2} alignItems="center">
          <CircularProgress />
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            Loading profile...
          </Typography>
        </Stack>
      </Box>
    );
  }

  const resolvedProfile = profile || {};
  const displayName = useMemo(
    () => resolvedProfile?.name || user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || roleLabel,
    [resolvedProfile?.name, roleLabel, user]
  );

  const initials = useMemo(() => {
    const parts = String(displayName || '').split(' ').filter(Boolean);
    if (!parts.length) return roleLabel?.[0]?.toUpperCase() || 'U';
    return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('');
  }, [displayName, roleLabel]);

  const profilePicture =
    resolvedProfile?.profilePicture ||
    resolvedProfile?.profilePictureUrl ||
    resolvedProfile?.profilePhoto ||
    user?.profilePicture ||
    user?.photoUrl ||
    '';

  const email = resolvedProfile?.email || user?.email || 'No email available';
  const title = resolvedProfile?.title || user?.title || 'Not set';
  const designation = resolvedProfile?.designation || user?.designation || 'Not set';
  const department = resolvedProfile?.department || resolvedProfile?.branch || user?.department || user?.branch || 'Not assigned';
  const phone = resolvedProfile?.phone || user?.phone || 'Not added';
  const onboardingStatus = String(resolvedProfile?.onboardingStatus || user?.onboardingStatus || 'active').replace(/_/g, ' ');
  const isActive = resolvedProfile?.isActive ?? user?.isActive ?? false;
  const isOnboardingComplete = resolvedProfile?.isOnboardingComplete ?? user?.isOnboardingComplete ?? false;

  const topStats = [
    { label: 'Status', value: isActive ? 'Active' : 'Pending', icon: EventAvailableIcon },
    { label: 'Onboarding', value: isOnboardingComplete ? 'Complete' : 'In progress', icon: VerifiedUserIcon },
    { label: 'Role', value: roleLabel, icon: PersonIcon },
  ];

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      <Container maxWidth="lg" sx={{ py: { xs: 2, md: 3 } }}>
        <Box sx={{ ...heroSectionStyle(theme), mb: 3 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2.5} alignItems={{ xs: 'flex-start', md: 'center' }}>
            <Avatar
              src={profilePicture}
              alt={displayName}
              sx={{
                width: 92,
                height: 92,
                border: '3px solid rgba(255,255,255,0.28)',
                boxShadow: 8,
                bgcolor: 'rgba(255,255,255,0.18)'
              }}
            >
              {initials}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.8)', letterSpacing: 1.2 }}>
                {roleTitle}
              </Typography>
              <Typography variant="h4" sx={{ color: '#fff', fontWeight: 900, lineHeight: 1.05, mb: 0.75 }}>
                {displayName}
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)', maxWidth: 760 }}>
                {roleSubtitle}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: 'wrap', rowGap: 1 }}>
                <Chip label={roleLabel} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff', fontWeight: 700 }} />
                <Chip label={onboardingStatus} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: '#fff', fontWeight: 700 }} />
                <Chip label={department} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: '#fff', fontWeight: 700 }} />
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
                      Your profile identity and access snapshot.
                    </Typography>
                  </Box>
                  <Divider />
                  <InfoRow icon={BadgeIcon} label="Title" value={title} />
                  <InfoRow icon={WorkIcon} label="Department / Team" value={department} />
                  <InfoRow icon={EmailIcon} label="Email" value={email} />
                  <InfoRow icon={PhoneIcon} label="Phone" value={phone} />
                  <InfoRow icon={PersonIcon} label="Designation" value={designation} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={8}>
            <Stack spacing={3}>
              <Grid container spacing={2.5}>
                {topStats.map((item) => (
                  <Grid item xs={12} sm={4} key={item.label}>
                    <StatCard icon={item.icon} label={item.label} value={item.value} theme={theme} />
                  </Grid>
                ))}
              </Grid>

              <Card elevation={0} sx={{ ...elevatedSurfaceStyle(theme), ...interactiveLiftStyle(theme) }}>
                <CardContent sx={{ p: 3 }}>
                  <Stack spacing={2.5}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 800 }}>
                        Access Snapshot
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Compact overview of your account and onboarding state.
                      </Typography>
                    </Box>
                    <Divider />
                    <Grid container spacing={2.5}>
                      <Grid item xs={12} sm={6}>
                        <InfoRow icon={PersonIcon} label="Display Name" value={displayName} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <InfoRow icon={EmailIcon} label="Login Email" value={email} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <InfoRow icon={WorkIcon} label="Department / Team" value={department} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <InfoRow icon={BadgeIcon} label="Designation" value={designation} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <InfoRow icon={VerifiedUserIcon} label="Onboarding" value={onboardingStatus} />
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

export default CompactRoleProfile;
