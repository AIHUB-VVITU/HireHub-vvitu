import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Chip,
  CircularProgress,
  Alert,
  Button,
  useTheme
} from '@mui/material';
import {
  Assessment as AssessmentIcon,
  Timeline as TimelineIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import { getDirectorDashboardStats } from '../../services/directorDashboardService';
import {
  pageBackgroundStyle,
  heroSectionStyle,
  elevatedSurfaceStyle,
} from '../../theme/designSystem';

const Statistics = () => {
  const theme = useTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getDirectorDashboardStats();
      setStats(response?.data || response);
    } catch (err) {
      setError(err.message || 'Failed to load statistics');
      toast.error('Failed to load statistics');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <Box sx={pageBackgroundStyle(theme)}>
        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh' }}>
            <CircularProgress size={60} />
          </Box>
        </Container>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={pageBackgroundStyle(theme)}>
        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 3 }}>
            <Alert severity="error" action={
              <Button color="inherit" size="small" onClick={fetchStatistics}>
                Retry
              </Button>
            }>
              {error}
            </Alert>
          </Paper>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={pageBackgroundStyle(theme)}>
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Gradient Hero Section */}
      <Box
        sx={{
          ...heroSectionStyle(theme),
          px: 4,
          position: 'relative',
          '&::before': {
            ...heroSectionStyle(theme)['&::before'],
            background: theme.palette.mode === 'dark'
              ? 'radial-gradient(circle at top right, rgba(96, 165, 250, 0.12) 0%, transparent 60%)'
              : 'radial-gradient(circle at top right, rgba(255, 255, 255, 0.12) 0%, transparent 60%)',
          },
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: theme => theme.palette.mode === 'dark'
                ? 'rgba(27, 54, 93, 0.2)'
                : 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: theme => theme.palette.mode === 'dark'
                ? '2px solid rgba(27, 54, 93, 0.3)'
                : '2px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            }}
          >
            <AssessmentIcon sx={{ fontSize: 40, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 0.5 }}>
              Statistics & Analytics
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)', display: 'flex', alignItems: 'center', gap: 1 }}>
              <TimelineIcon sx={{ fontSize: 18 }} />
              Comprehensive placement data and insights
            </Typography>
            <Box sx={{ mt: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip label={`Placement Rate: ${stats?.placementRate || 0}%`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Students: ${stats?.totalStudents || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Active Drives: ${stats?.activeNotifications || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Placed: ${stats?.placedStudents || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Total Applications: ${stats?.totalApplications || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Pending Applications: ${stats?.pendingApplications || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Shortlisted: ${stats?.shortlistedApplications || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Selected: ${stats?.selectedApplications || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Closed Drives: ${stats?.closedNotifications || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Draft Drives: ${stats?.draftNotifications || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Total Staff: ${stats?.totalStaff || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Active Staff: ${stats?.activeStaff || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Note: Charts Coming Soon */}
      <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 3, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          📊 Advanced Charts & Visualizations
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Interactive charts and detailed analytics coming soon
        </Typography>
      </Paper>
    </Container>
    </Box>
  );
};

export default Statistics;
