import { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Stack,
  Divider,
  Chip,
  Avatar,
  CircularProgress,
  Alert,
  Button
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  School as SchoolIcon,
  BusinessCenter as BusinessCenterIcon,
  CheckCircle as CheckCircleIcon,
  Assessment as AssessmentIcon,
  Timeline as TimelineIcon,
  PieChart as PieChartIcon,
  BarChart as BarChartIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import { getDirectorDashboardStats } from '../../services/directorDashboardService';

const Statistics = () => {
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
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ mt: 4 }}>
          <Alert severity="error" action={
            <Button color="inherit" size="small" onClick={fetchStatistics}>
              Retry
            </Button>
          }>
            {error}
          </Alert>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl">
      {/* Gradient Hero Section */}
      <Box
        sx={{
          background: theme => theme.palette.mode === 'dark'
            ? 'linear-gradient(135deg, rgba(27, 54, 93, 0.15) 0%, rgba(44, 74, 124, 0.15) 100%)'
            : 'linear-gradient(135deg, #1B365D 0%, #2C4A7C 100%)',
          borderRadius: 3,
          p: 4,
          mb: 3,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: theme => theme.palette.mode === 'dark'
            ? '0 8px 32px rgba(0, 0, 0, 0.4)'
            : '0 8px 32px rgba(27, 54, 93, 0.4)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at top right, rgba(255, 255, 255, 0.1) 0%, transparent 60%)',
            pointerEvents: 'none',
          }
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
          </Box>
        </Box>
      </Box>

      {/* Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Placement Rate */}
        <Grid item xs={12} md={6} lg={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #1B365D 0%, #2C4A7C 100%)', color: 'white' }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>
                    Overall Placement Rate
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700 }}>
                    {stats?.placementRate || 0}%
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    {stats?.placedStudents || 0} out of {stats?.totalStudents || 0}
                  </Typography>
                </Box>
                <TrendingUpIcon sx={{ fontSize: 48, opacity: 0.5 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Total Students */}
        <Grid item xs={12} md={6} lg={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #2C5F8D 0%, #1B365D 100%)', color: 'white' }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>
                    Total Students
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700 }}>
                    {stats?.totalStudents || 0}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    {stats?.activeStudents || 0} active
                  </Typography>
                </Box>
                <SchoolIcon sx={{ fontSize: 48, opacity: 0.5 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Total Drives */}
        <Grid item xs={12} md={6} lg={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #2C4A7C 0%, #1E3A5F 100%)', color: 'white' }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>
                    Job Notifications
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700 }}>
                    {stats?.totalNotifications || 0}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    {stats?.activeNotifications || 0} active
                  </Typography>
                </Box>
                <BusinessCenterIcon sx={{ fontSize: 48, opacity: 0.5 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Selected Students */}
        <Grid item xs={12} md={6} lg={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #28A745 0%, #1E7E34 100%)', color: 'white' }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>
                    Selected Students
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700 }}>
                    {stats?.selectedApplications || 0}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    Successfully placed
                  </Typography>
                </Box>
                <CheckCircleIcon sx={{ fontSize: 48, opacity: 0.5 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Detailed Statistics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Application Statistics */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
              <Avatar sx={{ bgcolor: '#34495E' }}>
                <PieChartIcon sx={{ color: '#fff' }} />
              </Avatar>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Application Breakdown
              </Typography>
            </Stack>
            <Divider sx={{ mb: 3 }} />
            
            <Stack spacing={2}>
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Total Applications</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>{stats?.totalApplications || 0}</Typography>
                </Stack>
              </Box>
              
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Pending</Typography>
                  <Chip label={stats?.pendingApplications || 0} color="warning" size="small" />
                </Stack>
              </Box>
              
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Shortlisted</Typography>
                  <Chip label={stats?.shortlistedApplications || 0} color="info" size="small" />
                </Stack>
              </Box>
              
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Selected</Typography>
                  <Chip label={stats?.selectedApplications || 0} color="success" size="small" />
                </Stack>
              </Box>
            </Stack>
          </Paper>
        </Grid>

        {/* Drive Statistics */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
              <Avatar sx={{ bgcolor: '#34495E' }}>
                <BarChartIcon sx={{ color: '#fff' }} />
              </Avatar>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Drive Status
              </Typography>
            </Stack>
            <Divider sx={{ mb: 3 }} />
            
            <Stack spacing={2}>
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Total Drives</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>{stats?.totalNotifications || 0}</Typography>
                </Stack>
              </Box>
              
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Active</Typography>
                  <Chip label={stats?.activeNotifications || 0} color="success" size="small" />
                </Stack>
              </Box>
              
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Closed</Typography>
                  <Chip label={stats?.closedNotifications || 0} color="default" size="small" />
                </Stack>
              </Box>
              
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Draft</Typography>
                  <Chip label={stats?.draftNotifications || 0} color="warning" size="small" />
                </Stack>
              </Box>
            </Stack>
          </Paper>
        </Grid>

        {/* Staff Statistics */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
              <Avatar sx={{ bgcolor: '#34495E' }}>
                <TimelineIcon sx={{ color: '#fff' }} />
              </Avatar>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Staff Overview
              </Typography>
            </Stack>
            <Divider sx={{ mb: 3 }} />
            
            <Stack spacing={3}>
              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Total CDC Members
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {stats?.totalStaff || 0}
                </Typography>
              </Box>
              
              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Active Members
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#28A745' }}>
                  {stats?.activeStaff || 0}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Grid>

        {/* Quick Insights */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%', bgcolor: theme => theme.palette.mode === 'dark' ? 'rgba(27, 54, 93, 0.2)' : 'rgba(27, 54, 93, 0.1)' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: theme => theme.palette.mode === 'dark' ? '#fff' : '#1B365D' }}>
              💡 Quick Insights
            </Typography>
            
            <Stack spacing={2}>
              <Typography variant="body2" sx={{ color: theme => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.9)' : '#2C4A7C' }}>
                • Placement rate is at {stats?.placementRate || 0}% with {stats?.placedStudents || 0} students placed
              </Typography>
              <Typography variant="body2" sx={{ color: theme => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.9)' : '#2C4A7C' }}>
                • {stats?.activeNotifications || 0} active job opportunities available
              </Typography>
              <Typography variant="body2" sx={{ color: theme => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.9)' : '#2C4A7C' }}>
                • {stats?.pendingApplications || 0} applications pending review
              </Typography>
              <Typography variant="body2" sx={{ color: theme => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.9)' : '#2C4A7C' }}>
                • {stats?.activeStaff || 0} CDC members actively managing placements
              </Typography>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      {/* Note: Charts Coming Soon */}
      <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'background.paper' }}>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          📊 Advanced Charts & Visualizations
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Interactive charts and detailed analytics coming soon
        </Typography>
      </Paper>
    </Container>
  );
};

export default Statistics;
