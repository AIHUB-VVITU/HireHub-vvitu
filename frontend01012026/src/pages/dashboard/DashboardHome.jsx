import { useState } from 'react';
import { Grid, Card, CardContent, Typography, Box, Paper, useMediaQuery, Button, Chip, LinearProgress, Alert, Divider, Collapse, IconButton, Stack } from '@mui/material';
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
  Assessment as AssessmentIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  ArrowForward as ArrowForwardIcon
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
import ApplyConfirmationModal from '../../components/drives/ApplyConfirmationModal';

const StatCard = ({ title, value, icon: IconComponent, color }) => (
  <Card sx={{ height: '100%', minHeight: '90px', display: 'flex', alignItems: 'center' }}>
    <CardContent sx={{ width: '100%', p: 1.5, '&:last-child': { pb: 1.5 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ flex: 1 }}>
          <Typography color="text.secondary" variant="body2" sx={{ fontSize: '0.75rem', mb: 0.5 }}>
            {title}
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, fontSize: '1.5rem' }}>
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            bgcolor: `${color}.light`,
            p: 1.5,
            borderRadius: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: '48px',
            minHeight: '48px'
          }}
        >
          <IconComponent sx={{ fontSize: 24, color: `${color}.main` }} />
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const DashboardHome = () => {
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));
  const { user } = useAuth();
  const [chartsExpanded, setChartsExpanded] = useState(false);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [selectedDrive, setSelectedDrive] = useState(null);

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

  // Application status breakdown - FIXED
  const appStatusBreakdown = {
    applied: apps.filter(app => {
      const status = (app.status || '').toLowerCase();
      return status === 'applied' || status === 'pending';
    }).length,
    shortlisted: apps.filter(app => (app.status || '').toLowerCase() === 'shortlisted').length,
    interview: apps.filter(app => {
      const status = (app.status || '').toLowerCase();
      return status === 'interview' || status === 'interview_scheduled';
    }).length,
    selected: apps.filter(app => (app.status || '').toLowerCase() === 'selected').length,
    rejected: apps.filter(app => (app.status || '').toLowerCase() === 'rejected').length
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

  // Modal handlers
  const handleApplyClick = (drive) => {
    setSelectedDrive(drive);
    setApplyModalOpen(true);
  };

  const handleCloseModal = () => {
    setApplyModalOpen(false);
    setSelectedDrive(null);
  };

  const handleViewDetails = () => {
    if (selectedDrive) {
      window.location.href = `/drives/${selectedDrive.id}`;
    }
  };

  const handleApplyNow = () => {
    if (selectedDrive) {
      window.location.href = `/drives/${selectedDrive.id}`;
    }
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

      {/* Personalized Welcome Header with Inline Profile Badge */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
        <Box>
          <Typography variant={isMobile ? 'h5' : 'h4'} sx={{ fontWeight: 700 }}>
            {getGreeting()}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {getMotivationalMessage()}
          </Typography>
        </Box>
        <Chip 
          icon={<PersonIcon />}
          label={`Profile ${profileCompletion}% Complete`}
          color={profileCompletion >= 80 ? 'success' : profileCompletion >= 50 ? 'warning' : 'error'}
          onClick={() => window.location.href = '/profile'}
          sx={{ fontWeight: 600 }}
        />
      </Box>

      {/* Urgent Drives Alert + Quick Actions Combined */}
      {urgentDrives.length > 0 && (
        <Alert severity="error" icon={<WarningIcon />} sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                ⚠️ {urgentDrives.length} drive{urgentDrives.length > 1 ? 's' : ''} closing in 48 hours!
              </Typography>
              <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                {urgentDrives.slice(0, 2).map(d => d.company).join(', ')}
              </Typography>
            </Box>
            <Button size="small" variant="contained" color="error" onClick={() => window.location.href = '/drives'}>
              View Urgent Drives
            </Button>
          </Box>
        </Alert>
      )}

      {/* Quick Actions - Priority Position */}
      <Box sx={{ mb: 2 }}>
        <QuickActionsWidget 
          onApplyClick={handleApplyClick}
          onUploadClick={handleUploadClick}
          onScheduleClick={handleScheduleClick}
        />
      </Box>

      {/* Key Stats Cards - Compact */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={{ xs: 6, sm: 3 }}>
          <StatCard
            title="Total Drives"
            value={stats.activeDrives}
            icon={BusinessIcon}
            color="info"
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <StatCard
            title="Eligible Drives"
            value={stats.eligibleDrives}
            icon={CheckCircleIcon}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <StatCard
            title="Applied"
            value={stats.totalApplications}
            icon={AssignmentIcon}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <StatCard
            title="Selected"
            value={stats.selected}
            icon={TrendingUpIcon}
            color="success"
          />
        </Grid>
      </Grid>

      {/* Recommended Drives - Horizontal Scroll */}
      {recommendedDrives.length > 0 && (
        <Paper sx={{ p: 2, mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1, fontSize: '1.1rem' }}>
              🎯 Top Matches for You
              <Chip label={recommendedDrives.length} size="small" color="primary" />
            </Typography>
            <Button size="small" endIcon={<ArrowForwardIcon />} onClick={() => window.location.href = '/drives'}>
              View All
            </Button>
          </Box>
          <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 1, '&::-webkit-scrollbar': { height: 8 }, '&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 1 } }}>
            {recommendedDrives.map(drive => {
              const daysLeft = Math.ceil((new Date(drive.deadline) - new Date()) / (1000 * 60 * 60 * 24));
              return (
                <Card key={drive.id} sx={{ minWidth: 280, maxWidth: 280, border: '2px solid', borderColor: 'primary.light' }}>
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem', mb: 0.5 }}>
                      {drive.company}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem', mb: 1 }}>
                      {drive.role}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                      <Typography variant="h6" color="primary" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
                        ₹{drive.ctc}L
                      </Typography>
                      <Chip 
                        label={`${daysLeft}d left`} 
                        size="small" 
                        color={daysLeft <= 2 ? 'error' : daysLeft <= 7 ? 'warning' : 'success'}
                        sx={{ fontSize: '0.7rem', height: 20 }}
                      />
                    </Box>
                    <Button 
                      variant="contained" 
                      size="small" 
                      fullWidth 
                      onClick={() => handleApplyClick(drive)}
                      sx={{ fontSize: '0.875rem' }}
                    >
                      Apply Now
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </Box>
        </Paper>
      )}

      {/* Application Status & Announcements - Side by Side */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 2, height: '100%' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1, fontSize: '1.1rem', mb: 1.5 }}>
              <AssessmentIcon color="primary" fontSize="small" /> My Applications
            </Typography>
            <Stack spacing={1}>
              {[
                { label: 'Applied', count: appStatusBreakdown.applied, icon: AssignmentIcon, color: 'info' },
                { label: 'Shortlisted', count: appStatusBreakdown.shortlisted, icon: CheckCircleIcon, color: 'warning' },
                { label: 'Interview', count: appStatusBreakdown.interview, icon: EventIcon, color: 'primary' },
                { label: 'Selected', count: appStatusBreakdown.selected, icon: TrendingUpIcon, color: 'success' },
                { label: 'Rejected', count: appStatusBreakdown.rejected, icon: WarningIcon, color: 'error' }
              ].map((status, index) => {
                const StatusIcon = status.icon;
                return (
                  <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1, bgcolor: 'action.hover', borderRadius: 1 }}>
                    <StatusIcon color={status.color} fontSize="small" />
                    <Typography variant="body2" sx={{ flex: 1, fontSize: '0.875rem' }}>
                      {status.label}
                    </Typography>
                    <Chip label={status.count} size="small" color={status.color} sx={{ minWidth: 40, fontWeight: 600 }} />
                  </Box>
                );
              })}
            </Stack>
            <Button size="small" fullWidth sx={{ mt: 1.5 }} variant="outlined" onClick={() => window.location.href = '/applications'}>
              View All Applications
            </Button>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 2, height: '100%' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1, fontSize: '1.1rem', mb: 1.5 }}>
              <NotificationsIcon color="primary" fontSize="small" /> Latest Updates
              {recentAnnouncements.length > 0 && (
                <Chip label={recentAnnouncements.length} size="small" color="primary" />
              )}
            </Typography>
            {recentAnnouncements.length > 0 ? (
              <Stack spacing={1}>
                {recentAnnouncements.map((announcement, index) => (
                  <Box key={announcement.id || index} sx={{ p: 1, bgcolor: 'action.hover', borderRadius: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
                      {announcement.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                      {announcement.createdAt ? formatDate(announcement.createdAt) : 'Recently'}
                    </Typography>
                  </Box>
                ))}
                <Button size="small" fullWidth variant="outlined" onClick={() => window.location.href = '/announcements'}>
                  All Announcements
                </Button>
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                No recent announcements
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Performance Analytics - Collapsible */}
      <Paper sx={{ p: 2 }}>
        <Box 
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
          onClick={() => setChartsExpanded(!chartsExpanded)}
        >
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
            📈 Performance Analytics
          </Typography>
          <IconButton size="small">
            {chartsExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>
        <Collapse in={chartsExpanded}>
          <Box sx={{ mt: 2 }}>
            <PerformanceMetricsWidget applications={applications} />
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <ApplicationFunnelChart applications={applications} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <StatusDistributionChart applications={applications} />
              </Grid>
            </Grid>
          </Box>
        </Collapse>
      </Paper>

      {/* Apply Confirmation Modal */}
      <ApplyConfirmationModal
        open={applyModalOpen}
        onClose={handleCloseModal}
        drive={selectedDrive}
        onViewDetails={handleViewDetails}
        onApply={handleApplyNow}
      />
    </Box>
  );
};

export default DashboardHome;
