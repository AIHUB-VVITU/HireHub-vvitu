import { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom'; // TODO: Add navigation later
import {
  Box,
  Container,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Stack,
  Chip,
  Avatar,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  CircularProgress,
  Alert,
  LinearProgress,
  useTheme
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
  Assignment as AssignmentIcon,
  Notifications as NotificationsIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  AccessTime as AccessTimeIcon,
  ArrowForward as ArrowForwardIcon,
  Dashboard as DashboardIcon,
  SupervisorAccount as SupervisorAccountIcon,
  School as SchoolIcon,
  BusinessCenter as BusinessCenterIcon,
  Assessment as AssessmentIcon,
  ThumbUp as ThumbUpIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import {
  getDirectorDashboardStats,
  getDirectorRecentNotifications,
  getDirectorUpcomingDeadlines,
  getDirectorRecentActivity,
  getDirectorRecentApplications,
  getPendingApprovals
} from '../../services/directorDashboardService';
import {
  pageContainerStyle,
  heroSectionStyle,
  SPACING,
  BORDERS,
  TYPOGRAPHY_SCALE,
  getStatusColor
} from '../../theme/designSystem';

const DashboardHome = () => {
  const theme = useTheme();
  // const navigate = useNavigate(); // TODO: Add navigation later
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Dashboard data state
  const [stats, setStats] = useState({
    totalNotifications: 0,
    activeNotifications: 0,
    closedNotifications: 0,
    draftNotifications: 0,
    totalApplications: 0,
    pendingApplications: 0,
    shortlistedApplications: 0,
    selectedApplications: 0,
    totalStudents: 0,
    placedStudents: 0,
    activeStudents: 0,
    totalStaff: 0,
    activeStaff: 0,
    placementRate: 0.0
  });
  const [pendingApprovalsCount, setPendingApprovalsCount] = useState(0);
  const [recentNotifications, setRecentNotifications] = useState([]);
  // const [upcomingDeadlines, setUpcomingDeadlines] = useState([]); // TODO: Add upcoming deadlines section
  const [recentActivity, setRecentActivity] = useState([]);
  // const [recentApplications, setRecentApplications] = useState([]); // TODO: Add recent applications section

  // Update time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch dashboard data
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch all dashboard data in parallel
      const [statsData, notificationsData, _deadlinesData, activityData, _applicationsData, pendingApprovalsData] = 
        await Promise.all([
          getDirectorDashboardStats(),
          getDirectorRecentNotifications(3),
          getDirectorUpcomingDeadlines(5),
          getDirectorRecentActivity(8),
          getDirectorRecentApplications(8),
          getPendingApprovals()
        ]);
      
      // Handle wrapped API responses (success: true, data: ...)
      setStats(statsData?.data || statsData);
      setRecentNotifications(notificationsData?.data || (Array.isArray(notificationsData) ? notificationsData : []));
      // setUpcomingDeadlines(deadlinesData?.data || (Array.isArray(deadlinesData) ? deadlinesData : [])); // TODO: Add deadlines section
      setRecentActivity(activityData?.data || (Array.isArray(activityData) ? activityData : []));
      // setRecentApplications(applicationsData?.data || (Array.isArray(applicationsData) ? applicationsData : [])); // TODO: Add applications section
      
      // Handle pending approvals count
      const pendingApprovals = pendingApprovalsData?.data?.pendingApprovals || [];
      setPendingApprovalsCount(pendingApprovals.length || 0);
      
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.message || 'Failed to load dashboard data');
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  // Format time for display
  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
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
      <Box sx={{ p: 3 }}>
        <Alert severity="error" action={
          <Button color="inherit" size="small" onClick={fetchDashboardData}>
            Retry
          </Button>
        }>
          {error}
        </Alert>
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={pageContainerStyle}>
      {/* Gradient Hero Section */}
      <Box sx={heroSectionStyle(theme)}>
        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: SPACING.hero.gap, flexWrap: 'wrap' }}>
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: theme.palette.mode === 'dark'
                ? 'rgba(96, 165, 250, 0.2)'
                : 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: theme.palette.mode === 'dark'
                ? '2px solid rgba(96, 165, 250, 0.3)'
                : '2px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            }}
          >
            <DashboardIcon sx={{ fontSize: 40, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ ...TYPOGRAPHY_SCALE.h4, fontWeight: 700, color: '#fff', mb: 0.5 }}>
              CDC Director Dashboard
            </Typography>
            <Typography variant="body1" sx={{ ...TYPOGRAPHY_SCALE.body1, color: 'rgba(255, 255, 255, 0.9)', display: 'flex', alignItems: 'center', gap: 1 }}>
              <AccessTimeIcon sx={{ fontSize: 18 }} />
              {formatDate(currentTime)} • {formatTime(currentTime)}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={SPACING.cardGrid} sx={{ mb: SPACING.section }}>
        {/* Placement Statistics */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            height: '100%',
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
            color: 'white',
            ...BORDERS.card(theme)
          }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="body2" sx={{ ...TYPOGRAPHY_SCALE.body2, opacity: 0.9, mb: 1 }}>
                    Placement Rate
                  </Typography>
                  <Typography variant="h3" sx={{ ...TYPOGRAPHY_SCALE.h3, fontWeight: 700 }}>
                    {stats.placementRate}%
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    {stats.placedStudents} / {stats.totalStudents} students
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.3)', width: 56, height: 56 }}>
                  <TrendingUpIcon fontSize="large" />
                </Avatar>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={stats.placementRate}
                sx={{
                  mt: 2,
                  height: 8,
                  borderRadius: 4,
                  bgcolor: 'rgba(255,255,255,0.3)',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: 'white'
                  }
                }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Total Students */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            height: '100%',
            background: `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)`,
            color: 'white',
            ...BORDERS.card(theme)
          }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="body2" sx={{ ...TYPOGRAPHY_SCALE.body2, opacity: 0.9, mb: 1 }}>
                    Total Students
                  </Typography>
                  <Typography variant="h3" sx={{ ...TYPOGRAPHY_SCALE.h3, fontWeight: 700 }}>
                    {stats.totalStudents}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    {stats.activeStudents} active
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.3)', width: 56, height: 56 }}>
                  <SchoolIcon fontSize="large" />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Job Notifications */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            height: '100%',
            background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.secondary.dark} 100%)`,
            color: 'white',
            ...BORDERS.card(theme)
          }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="body2" sx={{ ...TYPOGRAPHY_SCALE.body2, opacity: 0.9, mb: 1 }}>
                    Job Notifications
                  </Typography>
                  <Typography variant="h3" sx={{ ...TYPOGRAPHY_SCALE.h3, fontWeight: 700 }}>
                    {stats.totalNotifications}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    {stats.activeNotifications} active
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.3)', width: 56, height: 56 }}>
                  <BusinessCenterIcon fontSize="large" />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Total Applications */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            height: '100%',
            background: `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 100%)`,
            color: 'white',
            ...BORDERS.card(theme)
          }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="body2" sx={{ ...TYPOGRAPHY_SCALE.body2, opacity: 0.9, mb: 1 }}>
                    Total Applications
                  </Typography>
                  <Typography variant="h3" sx={{ ...TYPOGRAPHY_SCALE.h3, fontWeight: 700 }}>
                    {stats.totalApplications}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    {stats.selectedApplications} selected
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.3)', width: 56, height: 56 }}>
                  <AssignmentIcon fontSize="large" />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* CDC Staff */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            height: '100%',
            background: `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)`,
            color: 'white',
            ...BORDERS.card(theme)
          }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="body2" sx={{ ...TYPOGRAPHY_SCALE.body2, opacity: 0.9, mb: 1 }}>
                    CDC Staff Members
                  </Typography>
                  <Typography variant="h4" sx={{ ...TYPOGRAPHY_SCALE.h4, fontWeight: 700 }}>
                    {stats.totalStaff}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    {stats.activeStaff} active
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.3)', width: 56, height: 56 }}>
                  <SupervisorAccountIcon fontSize="large" />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Pending Applications */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            height: '100%',
            background: `linear-gradient(135deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.dark} 100%)`,
            color: 'white',
            ...BORDERS.card(theme)
          }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="body2" sx={{ ...TYPOGRAPHY_SCALE.body2, opacity: 0.9, mb: 1 }}>
                    Pending Applications
                  </Typography>
                  <Typography variant="h4" sx={{ ...TYPOGRAPHY_SCALE.h4, fontWeight: 700 }}>
                    {stats.pendingApplications}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    Needs review
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.3)', width: 56, height: 56 }}>
                  <AccessTimeIcon fontSize="large" />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Shortlisted */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            height: '100%',
            background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.secondary.dark} 100%)`,
            color: 'white',
            ...BORDERS.card(theme)
          }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="body2" sx={{ ...TYPOGRAPHY_SCALE.body2, opacity: 0.9, mb: 1 }}>
                    Shortlisted
                  </Typography>
                  <Typography variant="h4" sx={{ ...TYPOGRAPHY_SCALE.h4, fontWeight: 700 }}>
                    {stats.shortlistedApplications}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    In progress
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.3)', width: 56, height: 56 }}>
                  <AssessmentIcon fontSize="large" />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Selected */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            height: '100%',
            background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
            color: 'white',
            ...BORDERS.card(theme)
          }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="body2" sx={{ ...TYPOGRAPHY_SCALE.body2, opacity: 0.9, mb: 1 }}>
                    Selected Students
                  </Typography>
                  <Typography variant="h4" sx={{ ...TYPOGRAPHY_SCALE.h4, fontWeight: 700 }}>
                    {stats.selectedApplications}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    Placed successfully
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.3)', width: 56, height: 56 }}>
                  <CheckCircleIcon fontSize="large" />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Pending Approvals */}
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              height: '100%',
              background: `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)`,
              color: 'white',
              cursor: 'pointer',
              transition: 'transform 0.2s',
              ...BORDERS.card(theme),
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 4
              }
            }}
            onClick={() => window.location.href = '#/director/pending-approvals'}
          >
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="body2" sx={{ ...TYPOGRAPHY_SCALE.body2, opacity: 0.9, mb: 1 }}>
                    Pending Approvals
                  </Typography>
                  <Typography variant="h4" sx={{ ...TYPOGRAPHY_SCALE.h4, fontWeight: 700 }}>
                    {pendingApprovalsCount}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    Awaiting review
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.3)', width: 56, height: 56 }}>
                  <ThumbUpIcon fontSize="large" />
                </Avatar>
              </Stack>
            </CardContent>
            <CardActions sx={{ justifyContent: 'flex-end', pt: 0 }}>
              <Button
                size="small"
                sx={{ color: 'white', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}
                endIcon={<ArrowForwardIcon />}
                aria-label="Review pending approvals"
              >
                Review
              </Button>
            </CardActions>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Activity and Notifications */}
      <Grid container spacing={SPACING.cardGrid} sx={{ mb: SPACING.section }}>
        {/* Recent Notifications */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: SPACING.card.p, height: '100%', ...BORDERS.card(theme) }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ ...TYPOGRAPHY_SCALE.h6, fontWeight: 600 }}>
                Recent Job Notifications
              </Typography>
              <Button size="small" endIcon={<ArrowForwardIcon />} aria-label="View all job notifications">
                View All
              </Button>
            </Box>
            <Divider sx={{ mb: 2 }} />
            {recentNotifications.length > 0 ? (
              <Stack spacing={2}>
                {recentNotifications.map((notification, index) => (
                  <Card key={index} variant="outlined" sx={BORDERS.card(theme)}>
                    <CardContent sx={{ pb: 1 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                        <Box>
                          <Typography variant="subtitle1" sx={{ ...TYPOGRAPHY_SCALE.subtitle1, fontWeight: 600 }}>
                            {notification.company}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={TYPOGRAPHY_SCALE.body2}>
                            {notification.jobRole}
                          </Typography>
                          <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                            <Chip label={notification.status} size="small" color="primary" />
                            <Chip label={`${notification.applicants} applicants`} size="small" variant="outlined" />
                          </Stack>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ ...TYPOGRAPHY_SCALE.body2, textAlign: 'center', py: 4 }}>
                No recent notifications
              </Typography>
            )}
          </Paper>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: SPACING.card.p, height: '100%', ...BORDERS.card(theme) }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ ...TYPOGRAPHY_SCALE.h6, fontWeight: 600 }}>
                Recent Activity
              </Typography>
            </Box>
            <Divider sx={{ mb: 2 }} />
            {recentActivity.length > 0 ? (
              <Stack spacing={2}>
                {recentActivity.slice(0, 5).map((activity, index) => (
                  <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    <Avatar sx={{ bgcolor: activity.type === 'application' ? theme.palette.success.light : theme.palette.primary.light, width: 32, height: 32 }}>
                      {activity.type === 'application' ? <AssignmentIcon fontSize="small" /> : <NotificationsIcon fontSize="small" />}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" sx={TYPOGRAPHY_SCALE.body2}>
                        {activity.description}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(activity.timestamp).toLocaleString()}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ ...TYPOGRAPHY_SCALE.body2, textAlign: 'center', py: 4 }}>
                No recent activity
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Paper sx={{ p: SPACING.card.p, mb: SPACING.section, ...BORDERS.card(theme) }}>
        <Typography variant="h6" sx={{ ...TYPOGRAPHY_SCALE.h6, fontWeight: 600, mb: SPACING.card.contentGap }}>
          Quick Actions
        </Typography>
        <Grid container spacing={SPACING.cardGrid}>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="outlined"
              color="primary"
              size="large"
              sx={{ py: 2 }}
              aria-label="View statistics"
            >
              View Statistics
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="outlined"
              color="secondary"
              size="large"
              sx={{ py: 2 }}
              aria-label="Manage students"
            >
              Manage Students
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="outlined"
              color="info"
              size="large"
              sx={{ py: 2 }}
              aria-label="Manage staff"
            >
              Manage Staff
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="outlined"
              color="success"
              size="large"
              sx={{ py: 2 }}
              aria-label="View reports"
            >
              View Reports
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default DashboardHome;
