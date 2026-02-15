import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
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
  Alert
} from '@mui/material';
import {
  Add as AddIcon,
  Visibility as VisibilityIcon,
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
  Announcement as AnnouncementIcon,
  Timeline as TimelineIcon,
  Info as InfoIcon,
  PostAdd as PostAddIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import {
  getDashboardStats,
  getRecentNotifications,
  getUpcomingDeadlines,
  getRecentActivity,
  getRecentApplications
} from '../../services/dashboardService';

const DashboardHome = () => {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Dashboard data state
  const [stats, setStats] = useState({
    totalNotifications: 0,
    activeNotifications: 0,
    closedNotifications: 0,
    totalApplications: 0
  });
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);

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
      const [statsData, notificationsData, deadlinesData, activityData, applicationsData] =
        await Promise.all([
          getDashboardStats(),
          getRecentNotifications(3),
          getUpcomingDeadlines(5),
          getRecentActivity(8),
          getRecentApplications(8)
        ]);

      setStats(statsData);
      setRecentNotifications(Array.isArray(notificationsData) ? notificationsData : notificationsData.notifications || []);
      setUpcomingDeadlines(Array.isArray(deadlinesData) ? deadlinesData : deadlinesData.deadlines || []);
      setRecentActivity(Array.isArray(activityData) ? activityData : activityData.activities || []);
      setRecentApplications(Array.isArray(applicationsData) ? applicationsData : applicationsData.applications || []);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
      toast.error(`Failed to load dashboard: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'announcement':
        return <AnnouncementIcon fontSize="small" />;
      case 'deadline_change':
        return <ScheduleIcon fontSize="small" />;
      case 'status_change':
        return <InfoIcon fontSize="small" />;
      case 'result':
        return <PostAddIcon fontSize="small" />;
      default:
        return <TimelineIcon fontSize="small" />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'announcement':
        return 'primary';
      case 'deadline_change':
        return 'warning';
      case 'status_change':
        return 'info';
      case 'result':
        return 'success';
      default:
        return 'default';
    }
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const getDaysUntilDeadline = (deadline) => {
    const days = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    return days;
  };

  return (
    <Box sx={{ width: '100%', p: 3 }}>
      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Loading State */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress size={60} />
        </Box>
      ) : (
        <>
          {/* Gradient Hero Section */}
          <Box
            sx={{
              background: (theme) => theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, rgba(96, 165, 250, 0.15) 0%, rgba(52, 211, 153, 0.15) 100%)'
                : 'linear-gradient(135deg, #1B365D 0%, #2C5F8D 100%)',
              borderRadius: 3,
              p: 4,
              mb: 3,
              position: 'relative',
              overflow: 'hidden',
              boxShadow: (theme) => theme.palette.mode === 'dark'
                ? '0 8px 32px rgba(0, 0, 0, 0.4)'
                : '0 8px 32px rgba(27, 54, 93, 0.4)',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: (theme) => theme.palette.mode === 'dark'
                  ? 'radial-gradient(circle at 50% 50%, rgba(96, 165, 250, 0.1) 0%, transparent 50%)'
                  : 'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)',
                pointerEvents: 'none'
              }
            }}
          >
            <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: (theme) => theme.palette.mode === 'dark'
                    ? 'rgba(96, 165, 250, 0.2)'
                    : 'rgba(255, 255, 255, 0.25)',
                  backdropFilter: 'blur(10px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: (theme) => theme.palette.mode === 'dark'
                    ? '2px solid rgba(96, 165, 250, 0.3)'
                    : '2px solid rgba(255, 255, 255, 0.3)',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
                }}
              >
                <DashboardIcon sx={{ fontSize: 40, color: '#fff' }} />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 0.5 }}>
                  {getGreeting()}, CDC Admin!
                </Typography>
                <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                  {currentTime.toLocaleDateString('en-IN', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })} • {currentTime.toLocaleTimeString('en-IN')}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Stats Cards */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={6} sm={4} md={1.7}>
              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                <AssignmentIcon sx={{ fontSize: 32, color: 'primary.main', mb: 0.5 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'primary.main' }}>
                  {stats.totalNotifications}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Total Notifications
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={4} md={1.7}>
              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                <CheckCircleIcon sx={{ fontSize: 32, color: 'success.main', mb: 0.5 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'success.main' }}>
                  {stats.activeNotifications}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Active Drives
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={4} md={1.7}>
              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                <PeopleIcon sx={{ fontSize: 32, color: 'info.main', mb: 0.5 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'info.main' }}>
                  {stats.totalApplications}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Total Applications
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={4} md={1.7}>
              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                <ErrorIcon sx={{ fontSize: 32, color: 'error.main', mb: 0.5 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'error.main' }}>
                  {stats.closedNotifications}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Closed Drives
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={4} md={1.7}>
              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                <ScheduleIcon sx={{ fontSize: 32, color: 'warning.main', mb: 0.5 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'warning.main' }}>
                  {upcomingDeadlines.length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Upcoming Deadlines
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={4} md={1.7}>
              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                <TimelineIcon sx={{ fontSize: 32, color: 'secondary.main', mb: 0.5 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'secondary.main' }}>
                  {recentActivity.length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Recent Updates
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={4} md={1.7}>
              <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
                <NotificationsIcon sx={{ fontSize: 32, color: 'info.dark', mb: 0.5 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'info.dark' }}>
                  {recentApplications.length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  New Applications
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          <Grid container spacing={3} sx={{ mb: 3 }}>
            {/* Quick Actions */}
            <Grid item xs={12} md={4}>
              <Paper elevation={2} sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <TrendingUpIcon color="primary" />
                  Quick Actions
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Stack spacing={2}>
                  <Card variant="outlined" sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                    <CardContent>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          <AddIcon />
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                            Create Job Notification
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Post a new placement drive for students
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                    <CardActions>
                      <Button
                        size="small"
                        endIcon={<ArrowForwardIcon />}
                        onClick={() => navigate('/cdc/create-job-notification')}
                      >
                        Create Now
                      </Button>
                    </CardActions>
                  </Card>

                  <Card variant="outlined" sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                    <CardContent>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar sx={{ bgcolor: 'success.main' }}>
                          <VisibilityIcon />
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                            View All Notifications
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Manage and track all job notifications
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                    <CardActions>
                      <Button
                        size="small"
                        endIcon={<ArrowForwardIcon />}
                        onClick={() => navigate('/cdc/job-notifications')}
                      >
                        View All
                      </Button>
                    </CardActions>
                  </Card>

                  <Card variant="outlined" sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                    <CardContent>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar sx={{ bgcolor: 'info.main' }}>
                          <NotificationsIcon />
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                            Send Notifications
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Notify students about upcoming drives
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                    <CardActions>
                      <Button
                        size="small"
                        endIcon={<ArrowForwardIcon />}
                        disabled
                      >
                        Coming Soon
                      </Button>
                    </CardActions>
                  </Card>
                </Stack>
              </Paper>
            </Grid>

            {/* Recent Job Notifications */}
            <Grid item xs={12} md={8}>
              <Paper elevation={2} sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Recent Job Notifications
                  </Typography>
                  <Button
                    size="small"
                    endIcon={<ArrowForwardIcon />}
                    onClick={() => navigate('/cdc/job-notifications')}
                  >
                    View All
                  </Button>
                </Box>
                <Divider sx={{ mb: 2 }} />
                <Grid container spacing={2}>
                  {recentNotifications.map((notification) => (
                    <Grid item xs={12} sm={6} md={4} key={notification.id}>
                      <Card
                        variant="outlined"
                        sx={{
                          height: '100%',
                          transition: 'transform 0.2s',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: 3,
                            cursor: 'pointer'
                          }
                        }}
                        onClick={() => navigate(`/cdc/job-notifications/${notification.id}`)}
                      >
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                              {notification.jobRole}
                            </Typography>
                            <Chip
                              label={notification.status}
                              size="small"
                              color={notification.status === 'Active' ? 'success' : 'error'}
                            />
                          </Box>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            {notification.company}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                            📍 {notification.location}
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main', mt: 1 }}>
                            {notification.salaryRange}
                          </Typography>
                          <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <PeopleIcon fontSize="small" color="action" />
                            <Typography variant="caption" color="text.secondary">
                              {notification.applicants || 0} applicants
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Paper>
            </Grid>
          </Grid>

          <Grid container spacing={3}>
            {/* Recent Activity & Recent Applications */}
            <Grid item xs={12} md={6}>
              <Paper elevation={2} sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TimelineIcon color="primary" />
                    Recent Activity
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />

                {recentActivity.length > 0 ? (
                  <Box sx={{ overflowY: 'auto', maxHeight: 450 }}>
                    <Stack spacing={2}>
                      {recentActivity.map((activity, index) => (
                        <Card
                          key={`${activity.id}-${index}`}
                          variant="outlined"
                          sx={{
                            borderLeft: 4,
                            borderLeftColor: `${getActivityColor(activity.type)}.main`,
                            '&:hover': { bgcolor: 'action.hover', cursor: 'pointer' }
                          }}
                          onClick={() => navigate(`/cdc/job-notifications/${activity.notificationId}`)}
                        >
                          <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                            <Box sx={{ display: 'flex', alignItems: 'start', gap: 1.5 }}>
                              <Avatar
                                sx={{
                                  bgcolor: `${getActivityColor(activity.type)}.main`,
                                  width: 36,
                                  height: 36
                                }}
                              >
                                {getActivityIcon(activity.type)}
                              </Avatar>
                              <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                                  {activity.title}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                                  {activity.jobRole} • {activity.company}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                  <Chip
                                    label={activity.type.replace('_', ' ').toUpperCase()}
                                    size="small"
                                    color={getActivityColor(activity.type)}
                                    sx={{ height: 20 }}
                                  />
                                  <Typography variant="caption" color="text.secondary">
                                    {new Date(activity.timestamp).toLocaleDateString('en-IN', {
                                      day: 'numeric',
                                      month: 'short'
                                    })} • {new Date(activity.timestamp).toLocaleTimeString('en-IN', {
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </Typography>
                                </Box>
                              </Box>
                            </Box>
                          </CardContent>
                        </Card>
                      ))}
                    </Stack>
                  </Box>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <TimelineIcon sx={{ fontSize: 48, color: 'action.disabled', mb: 1 }} />
                    <Typography variant="body2" color="text.secondary">
                      No recent activity
                    </Typography>
                  </Box>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper elevation={2} sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AssignmentIcon color="primary" />
                    Recent Applications
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />

                <Box sx={{ overflowY: 'auto', maxHeight: 450 }}>
                  <TableContainer>
                    <Table size="small" stickyHeader>
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 600, width: '35%' }}>Student</TableCell>
                          <TableCell sx={{ fontWeight: 600, width: '45%' }}>Position</TableCell>
                          <TableCell sx={{ fontWeight: 600, width: '20%' }} align="center">Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {recentApplications.map((app) => (
                          <TableRow
                            key={app.id}
                            hover
                            sx={{ cursor: 'pointer' }}
                            onClick={() => {/* Add navigation to application details */ }}
                          >
                            <TableCell>
                              <Box>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  {app.studentName}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {app.rollNo}
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Box>
                                <Typography variant="body2">
                                  {app.jobRole}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {app.company}
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                label={app.status}
                                size="small"
                                color={app.status === 'shortlisted' ? 'success' : 'default'}
                                sx={{ textTransform: 'capitalize', minWidth: 80 }}
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
};

export default DashboardHome;