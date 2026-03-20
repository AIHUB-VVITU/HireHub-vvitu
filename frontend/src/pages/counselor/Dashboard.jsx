import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
  Button
} from '@mui/material';
import {
  Person as PersonIcon,
  CheckCircle as CheckCircleIcon,
  TrendingUp as TrendingUpIcon,
  Assignment as AssignmentIcon,
  Event as EventIcon,
  EventAvailable as EventAvailableIcon,
  Psychology as PsychologyIcon,
  Refresh as RefreshIcon,
  Assessment as AssessmentIcon
} from '@mui/icons-material';
import { getCounselorDashboard } from '../../services/counselorService';
import toast from 'react-hot-toast';
import {
  pageContainerStyle,
  heroSectionStyle,
  SPACING,
  BORDERS,
  TYPOGRAPHY_SCALE,
  emptyStateStyle,
  buttonGroupStyle,
  tableContainerStyle,
  GRADIENTS
} from '../../theme/designSystem';

export default function CounselorDashboard() {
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
      const response = await getCounselorDashboard();
      setDashboardData(response);
      setError(null);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setError(error.message || 'Failed to load dashboard data');
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleSession = () => {
    // Navigate to schedule session page
    toast.info('Calendar feature coming soon - redirecting to calendar page');
    // TODO: Navigate to /counselor/calendar when implemented
  };

  const handleViewReports = () => {
    // Navigate to reports page
    toast.info('Reports feature coming soon');
  };

  const handleRefresh = () => {
    setLoading(true);
    fetchDashboardData();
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

  const stats = dashboardData?.stats || {};
  const recentPlacements = dashboardData?.recentPlacements || [];
  const userName = sessionStorage.getItem('userName') || 'Counselor';
  const specialization = sessionStorage.getItem('specialization') || 'Career Guidance';

  // Show empty state if no students assigned
  const hasNoStudents = stats.assignedStudents === 0;

  const statCards = [
    {
      title: 'Assigned Students',
      value: stats.assignedStudents || 0,
      icon: PersonIcon,
      color: 'primary.main'
    },
    {
      title: 'Placed Students',
      value: stats.placedStudents || 0,
      icon: CheckCircleIcon,
      color: 'success.main'
    },
    {
      title: 'Placement Rate',
      value: `${stats.placementRate || 0}%`,
      icon: TrendingUpIcon,
      color: 'info.main'
    },
    {
      title: 'Active Applications',
      value: stats.activeApplications || 0,
      icon: AssignmentIcon,
      color: 'secondary.main'
    },
    {
      title: 'Upcoming Sessions',
      value: stats.upcomingSessions || 0,
      icon: EventIcon,
      color: 'warning.main'
    },
    {
      title: 'Pending Sessions',
      value: stats.pendingSessions || 0,
      icon: EventAvailableIcon,
      color: 'error.main'
    }
  ];

  return (
    <Box sx={pageContainerStyle}>
      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Gradient Hero Section */}
      <Box sx={(theme) => heroSectionStyle(theme)}>
        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Box
            sx={{
              width: { xs: 64, md: 80 },
              height: { xs: 64, md: 80 },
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
            <PsychologyIcon sx={{ fontSize: { xs: 32, md: 40 }, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ ...TYPOGRAPHY_SCALE.pageTitle, color: '#fff' }}>
              {getGreeting()}, {userName}!
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
              {specialization} • {currentTime.toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })} • {currentTime.toLocaleTimeString('en-IN')}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Action Buttons */}
      <Box sx={{ ...buttonGroupStyle, mb: 2, justifyContent: 'flex-end' }}>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
          size="small"
          disabled={loading}
          aria-label="Refresh dashboard data"
        >
          Refresh
        </Button>
        <Button
          variant="outlined"
          startIcon={<AssessmentIcon />}
          onClick={handleViewReports}
          size="small"
          aria-label="View counseling reports"
        >
          View Reports
        </Button>
        <Button
          variant="contained"
          startIcon={<EventIcon />}
          onClick={handleScheduleSession}
          size="small"
          aria-label="Schedule counseling session"
          sx={{
            background: (theme) => GRADIENTS.primary(theme),
            '&:hover': {
              background: 'linear-gradient(135deg, #152B4D 0%, #234A73 100%)',
            }
          }}
        >
          Schedule Session
        </Button>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={SPACING.cardGrid} sx={SPACING.section}>
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Paper
                elevation={0}
                sx={(theme) => ({
                  ...BORDERS.card(theme),
                  p: 3,
                  height: '100%',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: 2
                  }
                })}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 2,
                      background: (theme) => GRADIENTS.primary(theme),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: 2
                    }}
                  >
                    <Icon sx={{ fontSize: 28, color: '#fff' }} />
                  </Box>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontWeight: 500 }}>
                  {card.title}
                </Typography>
                <Typography {...TYPOGRAPHY_SCALE.statValue} color={card.color}>
                  {card.value}
                </Typography>
              </Paper>
            </Grid>
          );
        })}
      </Grid>

      {/* Empty State - No Students Assigned */}
      {hasNoStudents && !loading && (
        <Paper sx={(theme) => emptyStateStyle(theme)}>
          <PersonIcon sx={{ fontSize: 80, color: 'text.secondary', opacity: 0.5, mb: 2 }} />
          <Typography variant="h5" sx={{ ...TYPOGRAPHY_SCALE.subsectionTitle }}>
            No Students Assigned Yet
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            You don't have any students assigned to you yet. Once students are assigned by the HOD or admin, you'll see their details here.
          </Typography>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            aria-label="Refresh to check for assigned students"
          >
            Refresh to Check
          </Button>
        </Paper>
      )}

      {/* Recent Placements */}
      {recentPlacements.length > 0 && (
        <Paper
          elevation={0}
          sx={(theme) => ({
            ...BORDERS.card(theme),
            p: 3
          })}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <CheckCircleIcon sx={{ color: 'success.main', fontSize: 28 }} />
            <Typography {...TYPOGRAPHY_SCALE.subsectionTitle}>
              Recent Placements
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Latest successful placements from your assigned students
          </Typography>
          <TableContainer sx={(theme) => tableContainerStyle(theme)}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Student Name</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Company</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>Package</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentPlacements.map((placement, index) => (
                  <TableRow key={index} hover>
                    <TableCell>{placement.studentName}</TableCell>
                    <TableCell>{placement.companyName || placement.company}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>₹{placement.package} LPA</TableCell>
                    <TableCell>
                      {new Date(placement.placementDate || placement.date).toLocaleDateString('en-IN')}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label="Placed"
                        color="success"
                        size="small"
                        icon={<CheckCircleIcon />}
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}
    </Box>
  );
}
