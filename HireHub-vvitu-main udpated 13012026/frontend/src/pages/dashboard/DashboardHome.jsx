import { useState, useMemo } from 'react';
import { Grid, Card, CardContent, Typography, Box, Paper, useMediaQuery, Button, Chip, LinearProgress, Alert, Divider, Collapse, IconButton, Stack, TextField, MenuItem, FormControl, Select, InputLabel, Menu, ListItemIcon, ListItemText, Badge } from '@mui/material';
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
  Dashboard as DashboardIcon,
  FilterList as FilterListIcon,
  Sort as SortIcon,
  Bookmark as BookmarkIcon,
  BookmarkBorder as BookmarkBorderIcon,
  Share as ShareIcon,
  GetApp as GetAppIcon,
  ContentCopy as ContentCopyIcon,
  MoreVert as MoreVertIcon,
  CalendarMonth as CalendarMonthIcon,
  Search as SearchIcon,
  Close as CloseIcon,
  FilterAlt as FilterAltIcon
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
import QuickActionsWidget from '../../components/dashboard/QuickActionsWidget';
import GettingStartedCard from '../../components/dashboard/GettingStartedCard';
import DashboardSearchBar from '../../components/common/DashboardSearchBar';
import DeadlineProgressBar from '../../components/common/DeadlineProgressBar';
import SimilarStudentsChip from '../../components/common/SimilarStudentsChip';
import ApplyConfirmationModal from '../../components/drives/ApplyConfirmationModal';
import OnboardingTooltip from '../../components/common/OnboardingTooltip';
import { useUIPreferences } from '../../context/UIPreferencesContext';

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
  const [announcementsExpanded, setAnnouncementsExpanded] = useState(true);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [selectedDrive, setSelectedDrive] = useState(null);
  
  // Announcement states
  const [sortBy, setSortBy] = useState('Latest');
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    priority: 'All',
    type: 'All',
    status: 'All'
  });
  const [bookmarkedAnnouncements, setBookmarkedAnnouncements] = useState(new Set());
  const [expandedAnnouncements, setExpandedAnnouncements] = useState(new Set());
  const [menuAnchor, setMenuAnchor] = useState({});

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

  const { data: announcements, isLoading: announcementsLoading } = useQuery({
    queryKey: ['announcements'],
    queryFn: announcementService.getAllAnnouncements
  });

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: studentService.getProfile
  });

  // Normalize data in case backend returns objects or different shapes (must be before early return)
  const apps = Array.isArray(applications) ? applications : (applications?.items || []);
  const activeDrs = Array.isArray(drives) ? drives : (drives?.items || []);
  const announcementsData = Array.isArray(announcements) ? announcements : (announcements?.items || []);

  // Filter and sort announcements (useMemo must be before early return)
  const filteredAndSortedAnnouncements = useMemo(() => {
    let filtered = [...announcementsData];
    
    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(ann => 
        ann.title?.toLowerCase().includes(searchLower) ||
        ann.content?.toLowerCase().includes(searchLower) ||
        ann.author?.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply priority filter
    if (filters.priority !== 'All') {
      filtered = filtered.filter(ann => ann.priority === filters.priority);
    }
    
    // Apply type filter
    if (filters.type !== 'All') {
      filtered = filtered.filter(ann => ann.type === filters.type);
    }
    
    // Apply status filter
    if (filters.status !== 'All') {
      filtered = filtered.filter(ann => ann.status === filters.status);
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'Latest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'Oldest':
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'Priority':
        const priorityOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 };
        filtered.sort((a, b) => (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3));
        break;
      case 'Unread First':
        filtered.sort((a, b) => {
          const aRead = a.read || false;
          const bRead = b.read || false;
          if (aRead === bRead) return new Date(b.createdAt) - new Date(a.createdAt);
          return aRead ? 1 : -1;
        });
        break;
      default:
        break;
    }
    
    return filtered;
  }, [announcementsData, filters, sortBy]);
  
  // Recent announcements (top 5 from filtered)
  const recentAnnouncements = filteredAndSortedAnnouncements.slice(0, 5);
  
  // Count active filters
  const activeFiltersCount = Object.entries(filters).filter(([key, value]) => {
    if (key === 'search') return value !== '';
    return value !== 'All';
  }).length;

  if (appsLoading || drivesLoading || announcementsLoading || profileLoading) {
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
      window.location.href = `/drives/${selectedDrive.id}`;
    }
  };

  const handleApplyNow = () => {
    if (selectedDrive) {
      window.location.href = `/drives/${selectedDrive.id}`;
    }
  };
  
  // Announcement handlers
  const handleToggleBookmark = (announcementId) => {
    setBookmarkedAnnouncements(prev => {
      const newSet = new Set(prev);
      if (newSet.has(announcementId)) {
        newSet.delete(announcementId);
      } else {
        newSet.add(announcementId);
      }
      return newSet;
    });
  };
  
  const handleToggleExpand = (announcementId) => {
    setExpandedAnnouncements(prev => {
      const newSet = new Set(prev);
      if (newSet.has(announcementId)) {
        newSet.delete(announcementId);
      } else {
        newSet.add(announcementId);
      }
      return newSet;
    });
  };
  
  const handleMenuOpen = (event, announcementId) => {
    setMenuAnchor({ ...menuAnchor, [announcementId]: event.currentTarget });
  };
  
  const handleMenuClose = (announcementId) => {
    const newAnchor = { ...menuAnchor };
    delete newAnchor[announcementId];
    setMenuAnchor(newAnchor);
  };
  
  const handleCopyToClipboard = (announcement) => {
    const text = `${announcement.title}\n\n${announcement.content}\n\nPosted by: ${announcement.author}\nDate: ${formatDate(announcement.createdAt)}`;
    navigator.clipboard.writeText(text);
    handleMenuClose(announcement.id);
  };
  
  const handleExportToCalendar = (announcement) => {
    const event = {
      title: announcement.title,
      description: announcement.content,
      startDate: new Date(announcement.createdAt),
      endDate: new Date(announcement.createdAt)
    };
    
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:${event.title}
DESCRIPTION:${event.description}
DTSTART:${event.startDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTEND:${event.endDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z
END:VEVENT
END:VCALENDAR`;
    
    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${announcement.title.replace(/\s+/g, '_')}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    handleMenuClose(announcement.id);
  };
  
  const handleShare = async (announcement) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: announcement.title,
          text: announcement.content,
          url: window.location.href
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    }
    handleMenuClose(announcement.id);
  };
  
  const handleClearFilters = () => {
    setFilters({
      search: '',
      priority: 'All',
      type: 'All',
      status: 'All'
    });
  };

  const getMotivationalMessage = () => {
    if (apps.length === 0) return 'Start exploring placement opportunities!';
    if (appStatusBreakdown.selected > 0) return 'Congratulations on your success! 🎉';
    return 'Keep going, you\'re doing great!';
  };

  const handleViewAllDrives = () => {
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
            <Button size="small" variant="contained" color="error" onClick={() => window.location.href = '/drives'} aria-label="View urgent placement drives">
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
            onClick={() => window.location.href = '/drives?filter=eligible'}
            theme={muiTheme}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Applied"
            value={stats.totalApplications}
            icon={AssignmentIcon}
            color="primary"
            onClick={() => window.location.href = '/applications'}
            theme={muiTheme}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Selected"
            value={stats.selected}
            icon={TrendingUpIcon}
            color="success"
            onClick={() => window.location.href = '/applications?status=selected'}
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
            <Button size="small" endIcon={<ArrowForwardIcon />} onClick={() => window.location.href = '/drives'}>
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
            <Button size="small" fullWidth sx={{ mt: 1.5 }} variant="outlined" onClick={() => window.location.href = '/applications'} aria-label="View all applications">
              View All Applications
            </Button>
            </Collapse>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 2, height: '100%' }}>
            <Box 
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: announcementsExpanded ? 1.5 : 0 }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
                <NotificationsIcon color="primary" fontSize="small" />
                <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
                  Latest Updates
                </Typography>
                {recentAnnouncements.length > 0 && (
                  <Badge badgeContent={recentAnnouncements.length} color="primary" />
                )}
              </Box>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <IconButton 
                  size="small" 
                  onClick={() => setFiltersExpanded(!filtersExpanded)}
                  color={activeFiltersCount > 0 ? 'primary' : 'default'}
                >
                  <Badge badgeContent={activeFiltersCount} color="error">
                    <FilterListIcon fontSize="small" />
                  </Badge>
                </IconButton>
                <IconButton 
                  size="small" 
                  aria-label={announcementsExpanded ? "Collapse announcements" : "Expand announcements"}
                  onClick={() => setAnnouncementsExpanded(!announcementsExpanded)}
                >
                  {announcementsExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                </IconButton>
              </Box>
            </Box>
            
            {/* Filters Panel */}
            <Collapse in={filtersExpanded && announcementsExpanded}>
              <Box sx={{ mb: 2, p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
                <Stack spacing={1.5}>
                  <TextField
                    size="small"
                    placeholder="Search updates..."
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    InputProps={{
                      startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} fontSize="small" />
                    }}
                    fullWidth
                  />
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <FormControl size="small" sx={{ minWidth: 100, flex: 1 }}>
                      <InputLabel>Priority</InputLabel>
                      <Select
                        value={filters.priority}
                        label="Priority"
                        onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                      >
                        <MenuItem value="All">All</MenuItem>
                        <MenuItem value="Critical">Critical</MenuItem>
                        <MenuItem value="High">High</MenuItem>
                        <MenuItem value="Medium">Medium</MenuItem>
                        <MenuItem value="Low">Low</MenuItem>
                      </Select>
                    </FormControl>
                    <FormControl size="small" sx={{ minWidth: 100, flex: 1 }}>
                      <InputLabel>Type</InputLabel>
                      <Select
                        value={filters.type}
                        label="Type"
                        onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                      >
                        <MenuItem value="All">All</MenuItem>
                        <MenuItem value="General">General</MenuItem>
                        <MenuItem value="Drive-Specific">Drive-Specific</MenuItem>
                        <MenuItem value="Deadline">Deadline</MenuItem>
                        <MenuItem value="Result">Result</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                  {activeFiltersCount > 0 && (
                    <Button 
                      size="small" 
                      startIcon={<CloseIcon />}
                      onClick={handleClearFilters}
                      sx={{ alignSelf: 'flex-start' }}
                    >
                      Clear All Filters
                    </Button>
                  )}
                </Stack>
              </Box>
            </Collapse>
            
            <Collapse in={announcementsExpanded}>
              {/* Sort and Results */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {recentAnnouncements.length} {recentAnnouncements.length === 1 ? 'update' : 'updates'}
                </Typography>
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <Select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    displayEmpty
                    sx={{ fontSize: '0.875rem' }}
                  >
                    <MenuItem value="Latest">Latest</MenuItem>
                    <MenuItem value="Oldest">Oldest</MenuItem>
                    <MenuItem value="Priority">Priority</MenuItem>
                    <MenuItem value="Unread First">Unread First</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              
              {recentAnnouncements.length > 0 ? (
                <Stack spacing={1} sx={{ maxHeight: 400, overflowY: 'auto' }}>
                  {recentAnnouncements.map((announcement) => {
                    const isExpanded = expandedAnnouncements.has(announcement.id);
                    const isBookmarked = bookmarkedAnnouncements.has(announcement.id);
                    const isLongContent = (announcement.content?.length || 0) > 200;
                    const displayContent = isExpanded || !isLongContent 
                      ? announcement.content 
                      : `${announcement.content?.substring(0, 200)}...`;
                    
                    return (
                      <Card 
                        key={announcement.id} 
                        sx={{ 
                          border: announcement.priority === 'Critical' ? '2px solid' : '1px solid',
                          borderColor: announcement.priority === 'Critical' ? 'error.main' : 'divider',
                          bgcolor: announcement.read === false ? 'action.hover' : 'background.paper'
                        }}
                      >
                        <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                            <Box sx={{ flex: 1 }}>
                              <Box sx={{ display: 'flex', gap: 0.5, mb: 0.5, flexWrap: 'wrap' }}>
                                {announcement.priority && (
                                  <Chip 
                                    label={announcement.priority} 
                                    size="small"
                                    color={
                                      announcement.priority === 'Critical' ? 'error' :
                                      announcement.priority === 'High' ? 'warning' :
                                      announcement.priority === 'Medium' ? 'info' : 'default'
                                    }
                                    sx={{ height: 20, fontSize: '0.65rem' }}
                                  />
                                )}
                                {announcement.type && (
                                  <Chip 
                                    label={announcement.type} 
                                    size="small"
                                    variant="outlined"
                                    sx={{ height: 20, fontSize: '0.65rem' }}
                                  />
                                )}
                                {announcement.read === false && (
                                  <Chip 
                                    label="New" 
                                    size="small"
                                    color="primary"
                                    sx={{ height: 20, fontSize: '0.65rem' }}
                                  />
                                )}
                              </Box>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.875rem', mb: 0.5 }}>
                                {announcement.title}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', gap: 0.5, ml: 1 }}>
                              <IconButton 
                                size="small" 
                                onClick={() => handleToggleBookmark(announcement.id)}
                                sx={{ p: 0.5 }}
                              >
                                {isBookmarked ? <BookmarkIcon color="primary" fontSize="small" /> : <BookmarkBorderIcon fontSize="small" />}
                              </IconButton>
                              <IconButton 
                                size="small" 
                                onClick={(e) => handleMenuOpen(e, announcement.id)}
                                sx={{ p: 0.5 }}
                              >
                                <MoreVertIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </Box>
                          
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.813rem', mb: 0.5 }}>
                            {displayContent}
                          </Typography>
                          
                          {isLongContent && (
                            <Button 
                              size="small" 
                              onClick={() => handleToggleExpand(announcement.id)}
                              sx={{ fontSize: '0.75rem', p: 0.5, minHeight: 0 }}
                            >
                              {isExpanded ? 'Show less' : 'Read more'}
                            </Button>
                          )}
                          
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                              {announcement.author && `By ${announcement.author} • `}
                              {formatDate(announcement.createdAt)}
                            </Typography>
                          </Box>
                        </CardContent>
                        
                        {/* Action Menu */}
                        <Menu
                          anchorEl={menuAnchor[announcement.id]}
                          open={Boolean(menuAnchor[announcement.id])}
                          onClose={() => handleMenuClose(announcement.id)}
                        >
                          <MenuItem onClick={() => handleCopyToClipboard(announcement)}>
                            <ListItemIcon><ContentCopyIcon fontSize="small" /></ListItemIcon>
                            <ListItemText>Copy to Clipboard</ListItemText>
                          </MenuItem>
                          <MenuItem onClick={() => handleExportToCalendar(announcement)}>
                            <ListItemIcon><CalendarMonthIcon fontSize="small" /></ListItemIcon>
                            <ListItemText>Export to Calendar</ListItemText>
                          </MenuItem>
                          {navigator.share && (
                            <MenuItem onClick={() => handleShare(announcement)}>
                              <ListItemIcon><ShareIcon fontSize="small" /></ListItemIcon>
                              <ListItemText>Share</ListItemText>
                            </MenuItem>
                          )}
                        </Menu>
                      </Card>
                    );
                  })}
                  <Button 
                    size="small" 
                    fullWidth 
                    variant="outlined" 
                    onClick={() => window.location.href = '/announcements'}
                    endIcon={<ArrowForwardIcon />}
                  >
                    View All Updates
                  </Button>
                </Stack>
              ) : (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <NotificationsIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                  <Typography variant="body2" color="text.secondary">
                    No updates found
                  </Typography>
                  {activeFiltersCount > 0 && (
                    <Button size="small" onClick={handleClearFilters} sx={{ mt: 1 }}>
                      Clear Filters
                    </Button>
                  )}
                </Box>
              )}
            </Collapse>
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
