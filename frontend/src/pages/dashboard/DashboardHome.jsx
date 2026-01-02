import { Grid, Card, CardContent, Typography, Box, Paper, useMediaQuery, Button, Chip, LinearProgress, Alert, Divider } from '@mui/material';
import {
  Assignment as AssignmentIcon,
  Event as EventIcon,
  CheckCircle as CheckCircleIcon,
  Business as BusinessIcon,
  TrendingUp as TrendingUpIcon,
  Notifications as NotificationsIcon,
  Warning as WarningIcon,
  Person as PersonIcon,
  School as SchoolIcon,
  Assessment as AssessmentIcon
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '@mui/material/styles';
import { useAuth } from '../../context/AuthContext';
import { applicationService } from '../../services/applicationService';
import { driveService } from '../../services/driveService';
import { calendarService } from '../../services/calendarService';
import { announcementService } from '../../services/announcementService';
import { studentService } from '../../services/studentService';
import { checkEligibility } from '../../utils/eligibilityChecker';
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

  const { data: announcements, isLoading: announcementsLoading } = useQuery({
    queryKey: ['announcements'],
    queryFn: announcementService.getAllAnnouncements
  });

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: studentService.getProfile
  });

  if (appsLoading || drivesLoading || announcementsLoading || profileLoading) {
    return <Loading fullScreen />;
  }

  // Normalize data in case backend returns objects or different shapes
  const apps = Array.isArray(applications) ? applications : (applications?.items || []);
  const activeDrs = Array.isArray(drives) ? drives : (drives?.items || []);
  const announcementsData = Array.isArray(announcements) ? announcements : (announcements?.items || []);

  // Student info for eligibility checking - use actual profile data
  const student = {
    branch: profile?.branch || user?.branch || 'CSE',
    cgpa: profile?.cgpa || user?.cgpa || 0,
    backlogs: profile?.backlogs || user?.backlogs || 0,
    year: profile?.year || user?.year || 'Final Year'
  };

  // Calculate eligible drives
  const eligibleDrives = activeDrs.filter(drive => {
    if (!drive.eligibilityCriteria) return true;
    return checkEligibility(student, drive.eligibilityCriteria).isEligible;
  });

  // Find drives expiring soon (next 2 days)
  const urgentDrives = activeDrs.filter(drive => {
    const deadline = new Date(drive.deadline);
    const now = new Date();
    const daysLeft = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
    return daysLeft <= 2 && daysLeft >= 0;
  });

  // Application status breakdown
  const appStatusBreakdown = {
    pending: apps.filter(app => (app.status || '').toLowerCase() === 'pending').length,
    shortlisted: apps.filter(app => (app.status || '').toLowerCase() === 'shortlisted').length,
    rejected: apps.filter(app => (app.status || '').toLowerCase() === 'rejected').length,
    selected: apps.filter(app => (app.status || '').toLowerCase() === 'selected').length
  };

  // Get top 3 recommended drives (eligible, not applied, sorted by deadline)
  const appliedDriveIds = apps.map(app => app.driveId);
  const recommendedDrives = eligibleDrives
    .filter(drive => !appliedDriveIds.includes(drive.id))
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 3);

  // Recent announcements (last 3)
  const recentAnnouncements = announcementsData
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  // Calculate profile completion using actual profile data
  const calculateProfileCompletion = () => {
    if (!profile) return 0;
    
    const fields = [
      profile?.firstName,
      profile?.lastName,
      profile?.email,
      profile?.branch,
      profile?.cgpa,
      profile?.year,
      profile?.phone,
      profile?.rollNumber,
      profile?.resume,
      profile?.profilePhoto,
      profile?.skills && profile.skills.length > 0 ? profile.skills : null,
      profile?.projects && profile.projects.length > 0 ? profile.projects : null
    ];
    const completed = fields.filter(f => f !== undefined && f !== null && f !== '' && f !== 0).length;
    return Math.round((completed / fields.length) * 100);
  };

  const profileCompletion = calculateProfileCompletion();

  const stats = {
    totalApplications: apps.length,
    activeDrives: activeDrs.length,
    eligibleDrives: eligibleDrives.length,
    selected: appStatusBreakdown.selected,
    upcomingInterviews: 0 // Removed events dependency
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

      {/* Urgent Alerts Section */}
      {(urgentDrives.length > 0 || profileCompletion < 100) && (
        <Box sx={{ mb: 3 }}>
          {urgentDrives.length > 0 && (
            <Alert severity="error" icon={<WarningIcon />} sx={{ mb: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                ⚠️ URGENT: {urgentDrives.length} drive{urgentDrives.length > 1 ? 's' : ''} closing soon!
              </Typography>
              {urgentDrives.slice(0, 2).map(drive => {
                const daysLeft = Math.ceil((new Date(drive.deadline) - new Date()) / (1000 * 60 * 60 * 24));
                return (
                  <Typography key={drive.id} variant="body2" sx={{ ml: 2 }}>
                    • {drive.company} - {daysLeft} day{daysLeft !== 1 ? 's' : ''} left
                  </Typography>
                );
              })}
              <Button size="small" variant="outlined" color="error" sx={{ mt: 1 }} onClick={() => window.location.href = '/drives'}>
                View All Urgent Drives
              </Button>
            </Alert>
          )}
          {profileCompletion < 100 && (
            <Alert severity="warning" icon={<PersonIcon />}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                ⚠️ Profile {profileCompletion}% Complete
              </Typography>
              <Typography variant="body2">
                Complete your profile to unlock all {stats.activeDrives} drives!
              </Typography>
              <Button size="small" variant="outlined" color="warning" sx={{ mt: 1 }} onClick={() => window.location.href = '/profile'}>
                Complete Now
              </Button>
            </Alert>
          )}
        </Box>
      )}

      {/* Key Stats Cards - Compact */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <StatCard
            title="Total Drives"
            value={stats.activeDrives}
            icon={BusinessIcon}
            color="info"
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <StatCard
            title="Eligible Drives"
            value={stats.eligibleDrives}
            icon={CheckCircleIcon}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <StatCard
            title="Applied"
            value={stats.totalApplications}
            icon={AssignmentIcon}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <StatCard
            title="Selected"
            value={stats.selected}
            icon={TrendingUpIcon}
            color="success"
          />
        </Grid>
      </Grid>

      {/* Recommended Drives Widget */}
      {recommendedDrives.length > 0 && (
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
            🎯 Recommended Drives for You
            <Chip label={`${recommendedDrives.length} matches`} size="small" color="primary" />
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Based on your profile, here are the best opportunities
          </Typography>
          <Grid container spacing={2}>
            {recommendedDrives.map(drive => {
              const daysLeft = Math.ceil((new Date(drive.deadline) - new Date()) / (1000 * 60 * 60 * 24));
              return (
                <Grid key={drive.id} size={{ xs: 12, md: 4 }}>
                  <Card sx={{ height: '100%', border: '2px solid', borderColor: 'primary.light' }}>
                    <CardContent>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                        {drive.company}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {drive.role}
                      </Typography>
                      {drive.eligibilityCriteria && (
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1 }}>
                          {drive.eligibilityCriteria.branches && (
                            <Chip label={drive.eligibilityCriteria.branches.join(', ')} size="small" variant="outlined" icon={<SchoolIcon fontSize="small" />} />
                          )}
                          {drive.eligibilityCriteria.minCGPA && (
                            <Chip label={`CGPA ≥ ${drive.eligibilityCriteria.minCGPA}`} size="small" variant="outlined" />
                          )}
                        </Box>
                      )}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                        <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
                          ₹{drive.ctc}L
                        </Typography>
                        <Chip 
                          label={`${daysLeft} days left`} 
                          size="small" 
                          color={daysLeft <= 2 ? 'error' : daysLeft <= 7 ? 'warning' : 'success'}
                        />
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                        <Button variant="contained" size="small" fullWidth onClick={() => window.location.href = `/drives/${drive.id}`}>
                          Apply Now
                        </Button>
                        <Button variant="outlined" size="small" onClick={() => window.location.href = `/drives/${drive.id}`}>
                          View
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Paper>
      )}

      {/* Application Status Breakdown & Recent Announcements */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
              <AssessmentIcon color="primary" /> Application Status
            </Typography>
            <Box sx={{ mt: 2 }}>
              {[
                { label: 'Pending Review', count: appStatusBreakdown.pending, color: 'info' },
                { label: 'Shortlisted', count: appStatusBreakdown.shortlisted, color: 'warning' },
                { label: 'Selected', count: appStatusBreakdown.selected, color: 'success' },
                { label: 'Rejected', count: appStatusBreakdown.rejected, color: 'error' }
              ].map((status, index) => (
                <Box key={index} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="body2">{status.label}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {status.count} / {stats.totalApplications}
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={stats.totalApplications > 0 ? (status.count / stats.totalApplications) * 100 : 0}
                    color={status.color}
                    sx={{ height: 8, borderRadius: 1 }}
                  />
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
              <NotificationsIcon color="primary" /> Recent Announcements
              {recentAnnouncements.length > 0 && (
                <Chip label={recentAnnouncements.length} size="small" color="primary" />
              )}
            </Typography>
            {recentAnnouncements.length > 0 ? (
              <Box sx={{ mt: 2 }}>
                {recentAnnouncements.map((announcement, index) => (
                  <Box key={announcement.id || index}>
                    <Box sx={{ py: 1.5 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {announcement.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {announcement.createdAt ? formatDate(announcement.createdAt) : 'Recently'}
                      </Typography>
                    </Box>
                    {index < recentAnnouncements.length - 1 && <Divider />}
                  </Box>
                ))}
                <Button size="small" fullWidth sx={{ mt: 2 }} onClick={() => window.location.href = '/announcements'}>
                  View All Announcements
                </Button>
              </Box>
            ) : (
              <EmptyState
                title="No Announcements"
                message="No recent announcements available."
                icon="notifications"
              />
            )}
          </Paper>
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
    </Box>
  );
};

export default DashboardHome;
