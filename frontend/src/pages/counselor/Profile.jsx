import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Stack,
  Chip,
  Avatar,
  useTheme,
  Alert,
} from '@mui/material';
import { Person as PersonIcon, Email as EmailIcon, Work as WorkIcon, Phone as PhoneIcon, Badge as BadgeIcon } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { pageBackgroundStyle, heroSectionStyle, elevatedSurfaceStyle } from '../../theme/designSystem';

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

    return () => { mounted = false; };
  }, []);

  const displayName = useMemo(
    () => status?.name || user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Counselor',
    [status?.name, user]
  );

  const profilePicture = status?.profilePicture || user?.profilePicture || '';
  const branch = status?.branch || user?.branch || user?.department || 'Not assigned';
  const title = status?.title || user?.title || 'Counselor';
  const designation = status?.designation || user?.designation || 'Counselor';
  const collegeEmail = status?.collegeEmail || user?.collegeEmail || user?.email || 'No email available';
  const phone = status?.phone || user?.phone || 'Not added';

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      <Container maxWidth="md" sx={{ py: { xs: 2, md: 3 } }}>
        <Box sx={{ ...heroSectionStyle(theme), mb: 2.5 }}>
          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
            <Box sx={{ width: 72, height: 72, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.16)' }}>
              <PersonIcon sx={{ fontSize: 38, color: '#fff' }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" sx={{ color: '#fff', fontWeight: 800 }}>My Profile</Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Your counselor identity and account snapshot.
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Card elevation={0} sx={{ ...elevatedSurfaceStyle(theme) }}>
          <CardContent>
            <Stack spacing={2}>
              {error && <Alert severity="error">{error}</Alert>}
              <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                <Avatar src={profilePicture} sx={{ width: 72, height: 72 }}>
                  {displayName?.[0] || 'C'}
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>{displayName}</Typography>
                  <Chip label={user?.role || 'counselor'} size="small" color="primary" sx={{ width: 'fit-content', mt: 0.75 }} />
                </Box>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <BadgeIcon fontSize="small" />
                <Typography variant="body2">{title}</Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <WorkIcon fontSize="small" />
                <Typography variant="body2">Branch / Department: {branch}</Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <WorkIcon fontSize="small" />
                <Typography variant="body2">Designation: {designation}</Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <EmailIcon fontSize="small" />
                <Typography variant="body2">{collegeEmail}</Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <PhoneIcon fontSize="small" />
                <Typography variant="body2">{phone}</Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <WorkIcon fontSize="small" />
                <Typography variant="body2">Counseling dashboard access and assigned student management</Typography>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default Profile;