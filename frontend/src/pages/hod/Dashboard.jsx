import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  School as SchoolIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  PendingActions as PendingIcon,
  SupervisorAccount as SupervisorAccountIcon,
  Business as BusinessIcon
} from '@mui/icons-material';
import { getHODDashboard } from '../../services/hodService';
import toast from 'react-hot-toast';
import {
  pageContainerStyle,
  heroSectionStyle,
  SPACING,
  BORDERS,
  TYPOGRAPHY_SCALE,
  STATUS_COLORS,
  getStatusColor,
  statsCardItemStyle,
  tableContainerStyle
} from '../../theme/designSystem';

export default function Dashboard() {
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
      const response = await getHODDashboard();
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

  const { myDepartment, allDepartments, upcomingDrives } = dashboardData || {};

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
            <SupervisorAccountIcon sx={{ fontSize: { xs: 32, md: 40 }, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ ...TYPOGRAPHY_SCALE.pageTitle, color: '#fff' }}>
              {getGreeting()}, HOD!
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
              {myDepartment?.department || 'Department'} • {currentTime.toLocaleDateString('en-IN', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })} • {currentTime.toLocaleTimeString('en-IN')}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* My Department Stats */}
      <Box sx={SPACING.section}>
        <Typography {...TYPOGRAPHY_SCALE.sectionTitle}>
          📊 My Department Overview
        </Typography>
        <Grid container spacing={SPACING.cardGrid}>
          <Grid item {...statsCardItemStyle}>
            <Paper
              elevation={0}
              sx={(theme) => ({
                ...BORDERS.card(theme),
                p: 2,
                textAlign: 'center',
                height: '100%',
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 2
                }
              })}
            >
              <SchoolIcon sx={{ fontSize: 32, color: 'primary.main', mb: 0.5 }} />
              <Typography {...TYPOGRAPHY_SCALE.statValue} color="primary.main">
                {myDepartment?.totalStudents || 0}
              </Typography>
              <Typography {...TYPOGRAPHY_SCALE.statLabel}>
                Total Students
              </Typography>
            </Paper>
          </Grid>

          <Grid item {...statsCardItemStyle}>
            <Paper
              elevation={0}
              sx={(theme) => ({
                ...BORDERS.card(theme),
                p: 2,
                textAlign: 'center',
                height: '100%',
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 2
                }
              })}
            >
              <CheckCircleIcon sx={{ fontSize: 32, color: 'success.main', mb: 0.5 }} />
              <Typography {...TYPOGRAPHY_SCALE.statValue} color="success.main">
                {myDepartment?.placedStudents || 0}
              </Typography>
              <Typography {...TYPOGRAPHY_SCALE.statLabel}>
                Placed Students
              </Typography>
            </Paper>
          </Grid>

          <Grid item {...statsCardItemStyle}>
            <Paper
              elevation={0}
              sx={(theme) => ({
                ...BORDERS.card(theme),
                p: 2,
                textAlign: 'center',
                height: '100%',
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 2
                }
              })}
            >
              <TrendingUpIcon sx={{ fontSize: 32, color: 'info.main', mb: 0.5 }} />
              <Typography {...TYPOGRAPHY_SCALE.statValue} color="info.main">
                {myDepartment?.averagePackage?.toFixed(1) || '0.0'} LPA
              </Typography>
              <Typography {...TYPOGRAPHY_SCALE.statLabel}>
                Avg Package
              </Typography>
            </Paper>
          </Grid>

          <Grid item {...statsCardItemStyle}>
            <Paper
              elevation={0}
              sx={(theme) => ({
                ...BORDERS.card(theme),
                p: 2,
                textAlign: 'center',
                height: '100%',
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 2
                }
              })}
            >
              <PendingIcon sx={{ fontSize: 32, color: 'warning.main', mb: 0.5 }} />
              <Typography {...TYPOGRAPHY_SCALE.statValue} color="warning.main">
                {myDepartment?.placementPercentage?.toFixed(1) || '0.0'}%
              </Typography>
              <Typography {...TYPOGRAPHY_SCALE.statLabel}>
                Placement Rate
              </Typography>
            </Paper>
          </Grid>

          <Grid item {...statsCardItemStyle}>
            <Paper
              elevation={0}
              sx={(theme) => ({
                ...BORDERS.card(theme),
                p: 2,
                textAlign: 'center',
                height: '100%',
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 2
                }
              })}
            >
              <BusinessIcon sx={{ fontSize: 32, color: 'secondary.main', mb: 0.5 }} />
              <Typography {...TYPOGRAPHY_SCALE.statValue} color="secondary.main">
                {upcomingDrives || 0}
              </Typography>
              <Typography {...TYPOGRAPHY_SCALE.statLabel}>
                Upcoming Drives
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Box>

      {/* All Departments Comparison */}
      <Box sx={SPACING.section}>
        <Typography {...TYPOGRAPHY_SCALE.sectionTitle}>
          🏢 All Departments Comparison
        </Typography>
        <TableContainer component={Paper} sx={(theme) => tableContainerStyle(theme)}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Department</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>Students</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>Placed</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>Avg Package</TableCell>
                <TableCell align="center" sx={{ fontWeight: 600 }}>Placement Rate</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {allDepartments?.map((dept) => (
                <TableRow
                  key={dept.department}
                  sx={{
                    backgroundColor: dept.department === myDepartment?.department
                      ? (theme) => theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.1)' : 'rgba(27, 54, 93, 0.05)'
                      : 'transparent',
                    '&:hover': {
                      backgroundColor: (theme) => theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.05)'
                        : 'rgba(0, 0, 0, 0.02)'
                    }
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {dept.department}
                      {dept.department === myDepartment?.department && (
                        <Chip label="Your Dept" size="small" color="primary" />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell align="right"><strong>{dept.totalStudents}</strong></TableCell>
                  <TableCell align="right"><strong>{dept.placedStudents}</strong></TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontWeight={600} color="info.main">
                      {dept.averagePackage?.toFixed(1) || '0.0'} LPA
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={`${dept.placementPercentage?.toFixed(1) || '0.0'}%`}
                      color={dept.placementPercentage >= 60 ? 'success' : dept.placementPercentage >= 40 ? 'warning' : 'error'}
                      size="small"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* Quick Info */}
      <Box>
        <Paper
          elevation={0}
          sx={(theme) => ({
            ...BORDERS.card(theme),
            p: 3
          })}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <BusinessIcon sx={{ fontSize: 40, color: 'info.main' }} />
            <Box>
              <Typography variant="h3" color="info.main" sx={{ ...TYPOGRAPHY_SCALE.statValue }}>
                {upcomingDrives || 0}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Active Drives
              </Typography>
            </Box>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Active placement drives for {myDepartment?.department || 'your'} department
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
}
