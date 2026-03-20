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
  Tabs,
  Tab,
  Alert
} from '@mui/material';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { 
  Assessment as AssessmentIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';
import { fetchClient } from '../../services/apiClient';
import toast from 'react-hot-toast';

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const response = await fetchClient('/api/hod/analytics');
      setAnalytics(response);
      setError(null);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      setError(error.message || 'Failed to load analytics');
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

  const { myDepartment, allDepartmentsComparison } = analytics || {};

  return (
    <Box sx={{ width: '100%', p: 3 }}>
      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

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
            }}
          >
            <AssessmentIcon sx={{ fontSize: 40, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 0.5 }}>
              Department Analytics
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
              Comprehensive placement statistics and insights • {currentTime.toLocaleDateString('en-IN', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Tabs 
        value={tabValue} 
        onChange={(e, newValue) => setTabValue(newValue)} 
        sx={{ 
          mb: 3,
          '& .MuiTab-root': {
            fontWeight: 600,
            fontSize: '0.95rem'
          }
        }}
      >
        <Tab label="My Department" />
        <Tab label="All Departments Comparison" />
      </Tabs>

      {/* My Department Tab */}
      {tabValue === 0 && (
        <Box>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            📊 {myDepartment?.name || 'Department'} Statistics
          </Typography>

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} md={3}>
              <Paper elevation={2} sx={{ p: 2.5, textAlign: 'center', height: '100%' }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Total Students
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'primary.main' }}>
                  {myDepartment?.totalStudents || 0}
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={3}>
              <Paper elevation={2} sx={{ p: 2.5, textAlign: 'center', height: '100%' }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Placed
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'success.main' }}>
                  {myDepartment?.placedStudents || 0}
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={3}>
              <Paper elevation={2} sx={{ p: 2.5, textAlign: 'center', height: '100%' }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Placement %
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'primary.main' }}>
                  {myDepartment?.placementPercentage || 0}%
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={3}>
              <Paper elevation={2} sx={{ p: 2.5, textAlign: 'center', height: '100%' }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Avg Package
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 600, color: 'info.main' }}>
                  {myDepartment?.averagePackage || 0} LPA
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          {/* Package Distribution */}
          {myDepartment?.packageDistribution && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                📦 Package Distribution
              </Typography>
              <Paper elevation={2} sx={{ p: 3 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ textAlign: 'center', p: 1 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          0-5 LPA
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {myDepartment.packageDistribution['0-5'] || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          students
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ textAlign: 'center', p: 1 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          5-10 LPA
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 600, color: 'primary.main' }}>
                          {myDepartment.packageDistribution['5-10'] || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          students
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ textAlign: 'center', p: 1 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          10-15 LPA
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 600, color: 'success.main' }}>
                          {myDepartment.packageDistribution['10-15'] || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          students
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ textAlign: 'center', p: 1 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          15+ LPA
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 600, color: 'warning.main' }}>
                          {myDepartment.packageDistribution['15+'] || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          students
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Paper>
              </Box>
            )}

          {/* Top Recruiters */}
          {myDepartment?.topRecruiters && myDepartment.topRecruiters.length > 0 && (
            <Box>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                💼 Top Recruiters
              </Typography>
              <TableContainer component={Paper} elevation={2}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Rank</strong></TableCell>
                      <TableCell><strong>Company</strong></TableCell>
                      <TableCell align="center"><strong>Students Applied</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {myDepartment.topRecruiters.map((recruiter, index) => (
                      <TableRow key={index} hover>
                        <TableCell>
                          <Chip 
                            label={index + 1} 
                            size="small" 
                            color={index === 0 ? 'success' : 'default'}
                          />
                        </TableCell>
                        <TableCell><strong>{recruiter.company}</strong></TableCell>
                        <TableCell align="center">
                          <Chip 
                            label={recruiter.studentsApplied} 
                            size="small" 
                            color="primary" 
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </Box>
      )}

      {/* All Departments Comparison Tab */}
      {tabValue === 1 && (
        <Box>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            🏢 All Departments Comparison 2026
          </Typography>

          {/* Bar Chart */}
          <Card sx={{ mb: 3 }} elevation={2}>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={allDepartmentsComparison}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="department" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="placementPercentage" fill="#8884d8" name="Placement %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Comparison Table */}
          <TableContainer component={Paper} elevation={2}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Department</strong></TableCell>
                  <TableCell align="center"><strong>Total Students</strong></TableCell>
                  <TableCell align="center"><strong>Placed</strong></TableCell>
                  <TableCell align="center"><strong>Placement %</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {allDepartmentsComparison?.map((dept) => (
                  <TableRow 
                    key={dept.department}
                    sx={{
                      backgroundColor: dept.department === myDepartment?.name 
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
                        {dept.department === myDepartment?.name && (
                          <Chip label="Your Dept" size="small" color="primary" />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align="center"><strong>{dept.totalStudents}</strong></TableCell>
                    <TableCell align="center"><strong>{dept.placedStudents}</strong></TableCell>
                    <TableCell align="center">
                      <Chip
                        label={`${dept.placementPercentage}%`}
                        size="small"
                        color={dept.placementPercentage >= 60 ? 'success' : dept.placementPercentage >= 40 ? 'warning' : 'error'}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
    </Box>
  );
}
