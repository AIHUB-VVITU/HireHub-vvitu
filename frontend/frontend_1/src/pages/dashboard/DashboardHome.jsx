import { Grid, Card, CardContent, Typography, Box, Paper, useMediaQuery } from '@mui/material';
import {
  Assignment as AssignmentIcon,
  Event as EventIcon,
  CheckCircle as CheckCircleIcon,
  Business as BusinessIcon
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '@mui/material/styles';
import { useAuth } from '../../context/AuthContext';
import { applicationService } from '../../services/applicationService';
import { driveService } from '../../services/driveService';
import { calendarService } from '../../services/calendarService';
import { QUERY_KEYS } from '../../utils/constants';
import { Loading } from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';
import { formatDate } from '../../utils/dateFormatter';
import UrgentNotificationBanner from '../../components/dashboard/UrgentNotificationBanner';
import ApplicationFunnelChart from '../../components/dashboard/ApplicationFunnelChart';
import StatusDistributionChart from '../../components/dashboard/StatusDistributionChart';
import PerformanceMetricsWidget from '../../components/dashboard/PerformanceMetricsWidget';
import QuickActionsWidget from '../../components/dashboard/QuickActionsWidget';

const StatCard = ({ title, value, icon: IconComponent, color }) => (
  <Card sx={{ height: '100%', minHeight: '140px', display: 'flex', alignItems: 'center' }}>
    <CardContent sx={{ width: '100%', p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ flex: 1 }}>
          <Typography color="text.secondary" variant="body2" gutterBottom sx={{ fontSize: '0.875rem' }}>
            {title}
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 700, mt: 1 }}>
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            bgcolor: `${color}.light`,
            p: 2,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: '64px',
            minHeight: '64px'
          }}
        >
          <IconComponent sx={{ fontSize: 32, color: `${color}.main` }} />
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const DashboardHome = () => {
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  const { user } = useAuth();

  // Fetch data
  const { data: applications, isLoading: appsLoading } = useQuery({
    queryKey: [QUERY_KEYS.APPLICATIONS],
    queryFn: applicationService.getMyApplications
  });

  const { data: drives, isLoading: drivesLoading } = useQuery({
    queryKey: [QUERY_KEYS.ACTIVE_DRIVES],
    queryFn: driveService.getActiveDrives
  });

  const { data: upcomingEvents, isLoading: eventsLoading } = useQuery({
    queryKey: [QUERY_KEYS.UPCOMING_EVENTS],
    queryFn: () => calendarService.getUpcomingEvents(3)
  });

  if (appsLoading || drivesLoading || eventsLoading) {
    return <Loading fullScreen />;
  }

  // Normalize data in case backend returns objects or different shapes
  const apps = Array.isArray(applications) ? applications : (applications?.items || []);
  const activeDrs = Array.isArray(drives) ? drives : (drives?.items || []);
  const events = Array.isArray(upcomingEvents) ? upcomingEvents : (upcomingEvents?.items || []);

  const stats = {
    totalApplications: apps.length,
    activeDrives: activeDrs.length,
    selected: apps.filter(app => (app.status || '').toLowerCase() === 'selected').length,
    upcomingInterviews: events.filter(e => (e.type || '').toLowerCase() === 'interview').length
  };

  // Get dynamic greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    const firstName = user?.firstName || 'there';
    let timeGreeting = 'Good morning';
    
    if (hour >= 12 && hour < 18) timeGreeting = 'Good afternoon';
    else if (hour >= 18) timeGreeting = 'Good evening';

    return `${timeGreeting}, ${firstName}!`;
  };

  const getMotivationalMessage = () => {
    const messages = [
      'Keep applying and stay positive!',
      'Every application brings you closer to success!',
      'Your dream job is waiting for you!',
      'Persistence is the key to placement success!',
      'You\'ve got this! 💪'
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  const handleApplyClick = () => {
    window.location.href = '/drives';
  };

  const handleUploadClick = () => {
    window.location.href = '/documents';
  };

  const handleScheduleClick = () => {
    window.location.href = '/calendar';
  };

  return (
    <Box>
      {/* Urgent Notification Banner */}
      <UrgentNotificationBanner 
        applications={applications}
        upcomingEvents={upcomingEvents}
      />

      {/* Personalized Welcome Header */}
      <Box sx={{ mb: 4, animation: 'fadeIn 0.5s ease-in-out', '@keyframes fadeIn': { from: { opacity: 0 }, to: { opacity: 1 } } }}>
        <Typography variant={isMobile ? 'h5' : 'h4'} gutterBottom sx={{ fontWeight: 700 }}>
          {getGreeting()}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {getMotivationalMessage()}
        </Typography>
      </Box>

      {/* Key Stats Cards - Compact */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Total Applications"
            value={stats.totalApplications}
            icon={AssignmentIcon}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Active Drives"
            value={stats.activeDrives}
            icon={BusinessIcon}
            color="info"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Selections"
            value={stats.selected}
            icon={CheckCircleIcon}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Upcoming Interviews"
            value={stats.upcomingInterviews}
            icon={EventIcon}
            color="warning"
          />
        </Grid>
      </Grid>

      {/* Quick Actions Widget */}
      <Box sx={{ mb: 4 }}>
        <QuickActionsWidget 
          onApplyClick={handleApplyClick}
          onUploadClick={handleUploadClick}
          onScheduleClick={handleScheduleClick}
        />
      </Box>

      {/* Performance Metrics */}
      <Box sx={{ mb: 4 }}>
        <PerformanceMetricsWidget applications={applications} />
      </Box>

      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ApplicationFunnelChart applications={applications} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <StatusDistributionChart applications={applications} />
        </Grid>
      </Grid>

      {/* Upcoming Events */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          📅 Upcoming Events
        </Typography>
        {upcomingEvents && upcomingEvents.length > 0 ? (
          <Box sx={{ mt: 2 }}>
            {upcomingEvents.map((event) => (
              <Card key={event._id || event.id || event.title} sx={{ mb: 2, borderLeft: `4px solid ${event.color || '#2196F3'}` }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {event.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(event.startTime)}
                      </Typography>
                      {event.venue && (
                        <Typography variant="body2" color="text.secondary">
                          📍 {event.venue}
                        </Typography>
                      )}
                    </Box>
                    <Typography
                      variant="caption"
                      sx={{
                        bgcolor: event.color || 'primary.light',
                        color: 'white',
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 1,
                        textTransform: 'uppercase',
                        fontWeight: 600
                      }}
                    >
                      {(event.type || '').replace('_', ' ')}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        ) : (
          <EmptyState
            title="No Upcoming Events"
            message="You don't have any scheduled events at the moment."
            icon="event"
          />
        )}
      </Paper>
    </Box>
  );
};

export default DashboardHome;
