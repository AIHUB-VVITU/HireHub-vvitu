import { useState, useMemo } from 'react';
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
  ArrowForward as ArrowForwardIcon,
  Dashboard as DashboardIcon
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '@mui/material/styles';
import { useAuth } from '../../../context/AuthContext';
import { applicationService } from '../../../services/applicationService';
import { driveService } from '../../../services/driveService';
import { calendarService } from '../../../services/calendarService';
import { studentService } from '../../../services/studentService';
import { checkEligibility } from '../../../utils/eligibilityChecker';
import { QUERY_KEYS } from '../../../utils/constants';
import { Loading } from '../../../components/common/Loading';
import EmptyState from '../../../components/common/EmptyState';
import { formatDate } from '../../../utils/dateFormatter';
import UrgentNotificationBanner from '../../../components/dashboard/UrgentNotificationBanner';
import QuickActionsWidget from '../../../components/dashboard/QuickActionsWidget';
import GettingStartedCard from '../../../components/dashboard/GettingStartedCard';
import DashboardSearchBar from '../../../components/common/DashboardSearchBar';
import DeadlineProgressBar from '../../../components/common/DeadlineProgressBar';
import SimilarStudentsChip from '../../../components/common/SimilarStudentsChip';
import ApplyConfirmationModal from '../../../components/drives/ApplyConfirmationModal';
import OnboardingTooltip from '../../../components/common/OnboardingTooltip';
import { useUIPreferences } from '../../../context/UIPreferencesContext';

const StatCard = ({ title, value, icon: IconComponent, color, onClick, theme }) => (
  <Card 
    sx={{ 
      height: '100%', 
      minHeight: '90px', 
      display: 'flex', 
      alignItems: 'center',
      cursor: onClick ? 'pointer' : 'default',
      borderRadius: 3,
      background: theme.palette.mode === 'dark'
        ? 'rgba(26, 31, 46, 0.6)'
        : '#fff',
      border: theme.palette.mode === 'dark'
        ? '1px solid rgba(96, 165, 250, 0.1)'
        : '1px solid rgba(0, 0, 0, 0.08)',
      boxShadow: theme.palette.mode === 'dark'
        ? '0 4px 20px rgba(0, 0, 0, 0.3)'
        : '0 2px 8px rgba(0, 0, 0, 0.08)',
      transition: 'all 0.3s ease',
      '&:hover': onClick ? {
        transform: 'translateY(-4px)',
        boxShadow: theme.palette.mode === 'dark'
          ? '0 8px 32px rgba(0, 0, 0, 0.4)'
          : '0 4px 16px rgba(0, 0, 0, 0.12)',
      } : {}
    }}
    onClick={onClick}
  >
    <CardContent sx={{ width: '100%', p: 2, '&:last-child': { pb: 2 } }}>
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
  const { density, animationsEnabled } = useUIPreferences();
  const [appStatusExpanded, setAppStatusExpanded] = useState(true);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [selectedDrive, setSelectedDrive] = useState(null);

  // Onboarding steps for first-time users
  const onboardingSteps = [
    {
      target: '[data-onboarding="stats"]',
      title: 'Quick Statistics',
      description: 'See your placement drive stats at a glance - total drives, applications, and selections.'
    },
    {
      target: '[data-onboarding="quick-actions"]',
      title: 'Quick Actions',
      description: 'Access the most common tasks quickly - browse drives and check your applications.'
    },
    {
      target: '[data-onboarding="recommended"]',
      title: 'Recommended Drives',
      description: 'We show drives that match your profile and you haven\'t applied to yet.'
    },
    {
      target: '[data-onboarding="applications"]',
      title: 'Application Status',
      description: 'Track your application progress at different stages.'
    }
  ];

  // Fetch data
  const { data: applications, isLoading: appsLoading } = useQuery({
    queryKey: [QUERY_KEYS.APPLICATIONS],
    queryFn: applicationService.getMyApplications
  });

  const { data: drives, isLoading: drivesLoading } = useQuery({
    queryKey: [QUERY_KEYS.ACTIVE_DRIVES],
    queryFn: driveService.getActiveDrives
  });

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: studentService.getProfile
  });

  // Normalize data in case backend returns objects or different shapes (must be before early return)
  const apps = Array.isArray(applications) ? applications : (applications?.items || []);
  const activeDrs = Array.isArray(drives) ? drives : (drives?.items || []);

  if (appsLoading || drivesLoading || profileLoading) {
    return <Loading fullScreen />;
  }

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

  // Find drives expiring soon (within 24 hours only)
  const urgentDrives = activeDrs.filter(drive => {
    const deadline = new Date(drive.deadline);
    const now = new Date();
    const hoursLeft = (deadline - now) / (1000 * 60 * 60);
    return hoursLeft <= 24 && hoursLeft >= 0;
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
      window.location.href = `/student/drives/${selectedDrive.id}`;
    }
  };

  const handleApplyNow = () => {
    if (selectedDrive) {
      window.location.href = `/student/drives/${selectedDrive.id}`;
    }
  };

  const getMotivationalMessage = () => {
    if (apps.length === 0) return 'Start exploring placement opportunities!';
    if (appStatusBreakdown.selected > 0) return 'Congratulations on your success! 🎉';
    return 'Keep going, you\'re doing great!';
  };

  const handleViewAllDrives = () => {
    window.location.href = '/student/drives';
  };

  const handleViewApplications = () => {
    window.location.href = '/student/applications';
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

      {/* Gradient Hero Section */}
      <Box
        sx={{
          background: muiTheme.palette.mode === 'dark'
            ? 'linear-gradient(135deg, rgba(96, 165, 250, 0.15) 0%, rgba(52, 211, 153, 0.15) 100%)'
            : 'linear-gradient(135deg, #2C4A7C 0%, #0070C0 100%)',
          borderRadius: 3,
          p: 3,
          mb: 3,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: muiTheme.palette.mode === 'dark'
            ? '0 8px 32px rgba(0, 0, 0, 0.4)'
            : '0 8px 32px rgba(44, 74, 124, 0.4)',
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: muiTheme.palette.mode === 'dark'
                ? 'rgba(96, 165, 250, 0.2)'
                : 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: muiTheme.palette.mode === 'dark'
                ? '2px solid rgba(96, 165, 250, 0.3)'
                : '2px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            }}
          >
            <DashboardIcon sx={{ fontSize: 40, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant={isMobile ? 'h5' : 'h4'} sx={{ fontWeight: 700, color: '#fff', mb: 0.5 }}>
              {getGreeting()}
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
              {getMotivationalMessage()}
            </Typography>
          </Box>
          {profileCompletion < 50 && (
            <Chip 
              icon={<PersonIcon />}
              label={`Profile ${profileCompletion}% Complete`}
              onClick={() => window.location.href = '/profile'}
              sx={{ 
                fontWeight: 600,
                bgcolor: 'rgba(255, 255, 255, 0.2)',
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.3)'
                }
              }}
            />
          )}
        </Box>
      </Box>

      {/* Urgent Drives Alert */}
      {urgentDrives.length > 0 && (
        <Alert severity="error" icon={<WarningIcon />} sx={{ mb: 2 }} role="alert">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                ⚠️ URGENT: {urgentDrives.length} drive{urgentDrives.length > 1 ? 's' : ''} closing within 24 hours!
              </Typography>
              <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                {urgentDrives.slice(0, 2).map(d => d.company).join(', ')}
              </Typography>
            </Box>
              <Button size="small" variant="contained" color="error" onClick={() => window.location.href = '/student/drives'} aria-label="View urgent placement drives">
              View Urgent Drives
            </Button>
          </Box>
        </Alert>
      )}

      {/* Getting Started Checklist for New Users */}
      <GettingStartedCard 
        profile={{ ...profile, completionPercentage: profileCompletion }}
        applications={apps}
        onNavigate={(path) => window.location.href = path}
      />

      {/* Quick Search */}
      <Box sx={{ mb: 2 }}>
        <DashboardSearchBar />
      </Box>

      {/* Key Stats Cards - Above the Fold Priority */}
      <Grid container spacing={density === 'compact' ? 1.5 : 2} sx={{ mb: 2 }} data-onboarding="stats">
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
            title="Total Drives"
                      value={stats.activeDrives}
            icon={BusinessIcon}
            color="info"
            onClick={() => window.location.href = '/drives'}
            theme={muiTheme}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
            title="Eligible Drives"
            value={stats.eligibleDrives}
            icon={CheckCircleIcon}
            color="success"
                      onClick={() => window.location.href = '/student/drives?filter=eligible'}
            theme={muiTheme}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
            title="Applied"
            value={stats.totalApplications}
            icon={AssignmentIcon}
            color="primary"
                      onClick={() => window.location.href = '/student/applications'}
            theme={muiTheme}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
            title="Selected"
            value={stats.selected}
            icon={TrendingUpIcon}
            color="success"
                      onClick={() => window.location.href = '/student/applications?status=selected'}
            theme={muiTheme}
          />
        </Grid>
      </Grid>

      {/* Quick Actions - Secondary Priority */}
      <Box sx={{ mb: 2 }} data-onboarding="quick-actions">
        <QuickActionsWidget 
          onApplyClick={handleViewAllDrives}
          onUploadClick={handleUploadClick}
          onScheduleClick={handleScheduleClick}
          onTrackClick={handleViewApplications}
        />
      </Box>

      {/* Recommended Drives - Horizontal Scroll */}
      {recommendedDrives.length > 0 && (
        <Paper sx={{ p: 2, mb: 2 }} data-onboarding="recommended">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1, fontSize: '1.1rem' }}>
              🎯 Top Matches for You
              <Chip label={recommendedDrives.length} size="small" color="primary" />
            </Typography>
            <Button size="small" endIcon={<ArrowForwardIcon />} onClick={() => window.location.href = '/student/drives'}>
              View All
            </Button>
          </Box>
          <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 1, '&::-webkit-scrollbar': { height: 8 }, '&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 1 } }}>
            {recommendedDrives.map(drive => {
              const daysLeft = Math.ceil((new Date(drive.deadline) - new Date()) / (1000 * 60 * 60 * 24));
              // Generate recommendation reasons
              const reasons = [];
              if (drive.ctc >= 10) reasons.push('💰 High CTC');
              if (daysLeft <= 7) reasons.push('⏰ Ending Soon');
              const hasSkillMatch = profile?.skills?.some(skill => 
                drive.role?.toLowerCase().includes(skill.toLowerCase())
              );
              if (hasSkillMatch) reasons.push('✨ Skills Match');
              if (student.cgpa >= (drive.eligibilityCriteria?.minCGPA || 0) + 1) reasons.push('🎯 Strong Profile');
              
              // Simulate similar students count (in real app, fetch from backend)
              const similarStudents = Math.floor(Math.random() * 150) + 20;
              
              return (
                <Card key={drive.id} sx={{ minWidth: 300, maxWidth: 300, border: '2px solid', borderColor: 'primary.light' }}>
                  <CardContent sx={{ p: 2 }}>
                    {/* Recommendation reason badge */}
                    {reasons.length > 0 && (
                      <Chip 
                        label={reasons[0]} 
                        size="small" 
                        color="primary"
                        sx={{ 
                          fontSize: '0.65rem', 
                          height: 20, 
                          mb: 1,
                          fontWeight: 600
                        }}
                      />
                    )}
                    
                    <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem', mb: 0.5 }}>
                      {drive.company}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem', mb: 1 }}>
                      {drive.role}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="h6" color="primary" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
                        ₹{drive.ctc}L
                      </Typography>
                      <SimilarStudentsChip count={similarStudents} compact />
                    </Box>
                    
                    {/* Deadline progress bar */}
                    <Box sx={{ mb: 1.5 }}>
                      <DeadlineProgressBar deadline={drive.deadline} compact />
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
        <Grid size={{ xs: 12, md: 6 }} data-onboarding="applications">
          <Paper sx={{ p: 2, height: '100%' }}>
            <Box 
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', mb: appStatusExpanded ? 1.5 : 0 }}
              onClick={() => setAppStatusExpanded(!appStatusExpanded)}
            >
              <Typography variant="h6" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1, fontSize: '1.1rem' }}>
                <AssessmentIcon color="primary" fontSize="small" /> My Applications
              </Typography>
              <IconButton size="small" aria-label={appStatusExpanded ? "Collapse applications" : "Expand applications"}>
                {appStatusExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </IconButton>
            </Box>
            <Collapse in={appStatusExpanded}>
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
                  <Button size="small" fullWidth sx={{ mt: 1.5 }} variant="outlined" onClick={() => window.location.href = '/student/applications'} aria-label="View all applications">
              View All Applications
            </Button>
            </Collapse>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 2, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <NotificationsIcon color="primary" fontSize="small" />
              <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
                Latest Updates
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center', py: 3 }}>
              <NotificationsIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                No updates at this time
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Apply Confirmation Modal */}
      <ApplyConfirmationModal
        open={applyModalOpen}
        onClose={handleCloseModal}
        drive={selectedDrive}
        onViewDetails={handleViewDetails}
        onApply={handleApplyNow}
      />

      {/* Onboarding Tour for First-Time Users */}
      <OnboardingTooltip steps={onboardingSteps} autoStart={!isMobile} />
    </Box>
  );
};

export default DashboardHome;
