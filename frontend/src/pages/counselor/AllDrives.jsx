import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  CircularProgress,
  Alert,
  Stack,
  Card,
  CardContent,
  Chip,
  useTheme,
} from '@mui/material';
import { BusinessCenter as BusinessCenterIcon, Visibility as VisibilityIcon } from '@mui/icons-material';
import { driveService } from '../../services/driveService';
import { pageBackgroundStyle, heroSectionStyle, elevatedSurfaceStyle } from '../../theme/designSystem';

const AllDrives = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [drives, setDrives] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await driveService.getActiveDrives();
        setDrives(Array.isArray(response) ? response : []);
      } catch (err) {
        setError(err?.message || 'Failed to load drives');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const stats = useMemo(() => ({
    total: drives.length,
    active: drives.filter((drive) => !drive?.isExpired).length,
  }), [drives]);

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
        <Box sx={{ ...heroSectionStyle(theme), mb: 2.5 }}>
          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
            <Box sx={{ width: 72, height: 72, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.16)' }}>
              <BusinessCenterIcon sx={{ fontSize: 38, color: '#fff' }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" sx={{ color: '#fff', fontWeight: 800 }}>All Drives</Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Read-only placement drives in a student-style browsing view.
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
                <Chip label={`Total: ${stats.total}`} sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} size="small" />
                <Chip label={`Active: ${stats.active}`} sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} size="small" />
              </Stack>
            </Box>
          </Stack>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : (
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))' } }}>
            {drives.map((drive) => (
              <Card key={drive.id} elevation={0} sx={{ ...elevatedSurfaceStyle(theme), height: '100%' }}>
                <CardContent>
                  <Stack spacing={1.25}>
                    <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                      <Typography variant="h6" sx={{ fontWeight: 800 }} noWrap>{drive.company || 'Unknown Company'}</Typography>
                      <Chip label={drive.status || 'Active'} size="small" color={drive.isExpired ? 'default' : 'success'} />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ minHeight: 42 }}>
                      {drive.jobRole || drive.role || 'Placement opportunity'}
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      <Chip size="small" icon={<VisibilityIcon sx={{ fontSize: 16 }} />} label={`Views: ${drive.transparencyMetrics?.viewCount || 0}`} />
                      <Chip size="small" label={`${drive.ctc || 0} LPA`} />
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default AllDrives;