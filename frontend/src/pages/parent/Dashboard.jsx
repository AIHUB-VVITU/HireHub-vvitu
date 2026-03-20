import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Alert,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  useTheme
} from '@mui/material';
import {
  Person as PersonIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  TrendingUp as TrendingUpIcon,
  Assignment as AssignmentIcon,
  CheckCircle as CheckCircleIcon,
  Event as EventIcon,
  Business as BusinessIcon
} from '@mui/icons-material';
import { getParentDashboard } from '../../services/parentService';
import toast from 'react-hot-toast';
import CounselorCard from '../../components/parent/CounselorCard';
import {
  pageContainerStyle,
  heroSectionStyle,
  SPACING,
  BORDERS,
  TYPOGRAPHY_SCALE,
  getStatusColor
} from '../../theme/designSystem';

export default function ParentDashboard() {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [error, setError] = useState(null);

  // Update time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await getParentDashboard();
      if (response.success) {
        setDashboardData(response);
        setError(null);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setError(error.message || 'Failed to load dashboard data');
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };


  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  const childInfo = dashboardData?.childInfo || {};
  const stats = dashboardData?.stats || {};
  const placementInfo = dashboardData?.placementInfo;
  const upcomingEvents = dashboardData?.upcomingEvents || [];
  const recentActivities = dashboardData?.recentActivities || [];
  const parentName = sessionStorage.getItem('userName') || 'Parent';

  const statCards = [
    {
      title: 'Total Applications',
      value: stats.totalApplications || 0,
      icon: AssignmentIcon,
      color: theme.palette.primary.main,
      gradient: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`
    },
    {
      title: 'Pending Applications',
      value: stats.pendingApplications || 0,
      icon: WorkIcon,
      color: theme.palette.warning.main,
      gradient: `linear-gradient(135deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.dark} 100%)`
    },
    {
      title: 'Shortlisted',
      value: stats.shortlisted || 0,
      icon: TrendingUpIcon,
      color: theme.palette.info.main,
      gradient: `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)`
    },
    {
      title: 'Offers Received',
      value: stats.offersReceived || 0,
      icon: CheckCircleIcon,
      color: theme.palette.success.main,
      gradient: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`
    }
  ];

  return (
    <Box sx={pageContainerStyle}>
      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: SPACING.section }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Gradient Hero Section */}
      <Box sx={heroSectionStyle(theme)}>
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: SPACING.hero.gap, mb: SPACING.hero.contentGap }}>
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
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
              }}
            >
              <PersonIcon sx={{ fontSize: 40, color: '#fff' }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" sx={{ ...TYPOGRAPHY_SCALE.h4, fontWeight: 700, color: '#fff', mb: 0.5 }}>
                {getGreeting()}, {parentName}!
              </Typography>
              <Typography variant="body1" sx={{ ...TYPOGRAPHY_SCALE.body1, color: 'rgba(255, 255, 255, 0.9)' }}>
                Parent Dashboard • {currentTime.toLocaleDateString('en-IN', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </Typography>
            </Box>
          </Box>

          {/* Child Info Card Inside Hero */}
          <Paper
            elevation={0}
            sx={{
              p: SPACING.card.p,
              background: theme.palette.mode === 'dark'
                ? 'rgba(255, 255, 255, 0.05)'
                : 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              ...BORDERS.card(theme)
            }}
          >
            <Grid container spacing={SPACING.cardGrid}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Student Name</Typography>
                <Typography variant="h6" sx={{ ...TYPOGRAPHY_SCALE.h6, fontWeight: 600 }}>{childInfo.name || 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12} md={3}>
                <Typography variant="subtitle2" color="text.secondary">Roll Number</Typography>
                <Typography variant="body1" sx={{ ...TYPOGRAPHY_SCALE.body1, fontWeight: 500 }}>{childInfo.rollNumber || 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12} md={3}>
                <Typography variant="subtitle2" color="text.secondary">CGPA</Typography>
                <Typography variant="body1" sx={{ ...TYPOGRAPHY_SCALE.body1, fontWeight: 500 }}>{childInfo.cgpa || '0.0'}</Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Branch</Typography>
                <Typography variant="body1" sx={{ ...TYPOGRAPHY_SCALE.body1, fontWeight: 500 }}>{childInfo.branch || 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">Placement Status</Typography>
                <Chip
                  label={childInfo.placementStatus?.toUpperCase() || 'UNPLACED'}
                  size="small"
                  sx={{
                    bgcolor: getStatusColor(childInfo.placementStatus),
                    color: '#fff',
                    fontWeight: 600,
                    mt: 0.5
                  }}
                />
              </Grid>
            </Grid>
          </Paper>
        </Box>
      </Box>

      {/* Placement Info (If Placed) */}
      {placementInfo && (
        <Alert severity="success" icon={<CheckCircleIcon />} sx={{ mb: SPACING.section }}>
          <Typography variant="h6" sx={{ ...TYPOGRAPHY_SCALE.h6, fontWeight: 600 }}>Congratulations! Your child has been placed!</Typography>
          <Typography variant="body1" sx={TYPOGRAPHY_SCALE.body1}>
            <strong>{placementInfo.company}</strong> • {placementInfo.role} • Package: <strong>{placementInfo.package}</strong>
          </Typography>
        </Alert>
      )}

      {/* Statistics Cards */}
      <Grid container spacing={SPACING.cardGrid} sx={{ mb: SPACING.section }}>
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                elevation={0}
                sx={{
                  height: '100%',
                  background: card.gradient,
                  color: '#fff',
                  position: 'relative',
                  overflow: 'hidden',
                  ...BORDERS.card(theme),
                  transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 12px 24px rgba(0, 0, 0, 0.2)'
                  },
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    width: '100px',
                    height: '100px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '50%',
                    transform: 'translate(30%, -30%)'
                  }
                }}
              >
                <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Icon sx={{ fontSize: 40, opacity: 0.9 }} />
                    <Typography variant="h3" sx={{ ...TYPOGRAPHY_SCALE.h3, fontWeight: 700 }}>
                      {card.value}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ ...TYPOGRAPHY_SCALE.body2, opacity: 0.95, fontWeight: 500 }}>
                    {card.title}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Counselor Card */}
      <Box sx={{ mb: SPACING.section }}>
        <CounselorCard />
      </Box>

      <Grid container spacing={SPACING.cardGrid}>
        {/* Upcoming Events */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: SPACING.card.p, height: '100%', ...BORDERS.card(theme) }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <EventIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
              <Typography variant="h6" sx={{ ...TYPOGRAPHY_SCALE.h6, fontWeight: 600 }}>Upcoming Events</Typography>
            </Box>
            <Divider sx={{ mb: 2 }} />
            {upcomingEvents.length > 0 ? (
              <List>
                {upcomingEvents.map((event, idx) => (
                  <ListItem key={idx} sx={{ px: 0 }}>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: getStatusColor(event.status) }}>
                        <BusinessIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={event.company}
                      secondary={`${event.type} • ${new Date(event.date).toLocaleDateString()}`}
                      primaryTypographyProps={{ sx: TYPOGRAPHY_SCALE.body1 }}
                      secondaryTypographyProps={{ sx: TYPOGRAPHY_SCALE.body2 }}
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography color="text.secondary" align="center" py={4} sx={TYPOGRAPHY_SCALE.body2}>
                No upcoming events
              </Typography>
            )}
          </Paper>
        </Grid>

        {/* Recent Activities */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: SPACING.card.p, height: '100%', ...BORDERS.card(theme) }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <TrendingUpIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
              <Typography variant="h6" sx={{ ...TYPOGRAPHY_SCALE.h6, fontWeight: 600 }}>Recent Activities</Typography>
            </Box>
            <Divider sx={{ mb: 2 }} />
            {recentActivities.length > 0 ? (
              <List>
                {recentActivities.slice(0, 5).map((activity, idx) => (
                  <ListItem key={idx} sx={{ px: 0 }}>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: getStatusColor(activity.action) }}>
                        <WorkIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={activity.company}
                      secondary={
                        <>
                          {activity.action.toUpperCase()} • {activity.package}
                          <br />
                          {new Date(activity.date).toLocaleDateString()}
                        </>
                      }
                      primaryTypographyProps={{ sx: TYPOGRAPHY_SCALE.body1 }}
                      secondaryTypographyProps={{ sx: TYPOGRAPHY_SCALE.body2 }}
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography color="text.secondary" align="center" py={4} sx={TYPOGRAPHY_SCALE.body2}>
                No recent activities
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
