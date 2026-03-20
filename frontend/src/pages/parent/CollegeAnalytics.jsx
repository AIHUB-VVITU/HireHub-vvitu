import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Divider
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  School as SchoolIcon,
  Business as BusinessIcon,
  AttachMoney as MoneyIcon,
  PieChart as PieChartIcon,
  Assessment as AssessmentIcon
} from '@mui/icons-material';
import { getCollegeAnalytics } from '../../services/parentService';
import toast from 'react-hot-toast';

export default function CollegeAnalytics() {
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await getCollegeAnalytics();
      if (response.success) {
        setAnalyticsData(response);
        setError(null);
      }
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

  const overallStats = analyticsData?.overallStats || {};
  const deptAnalytics = analyticsData?.departmentAnalytics || [];
  const pkgDistribution = analyticsData?.packageDistribution || {};
  const topRecruiters = analyticsData?.topRecruiters || [];

  const overallStatCards = [
    {
      title: 'Total Students',
      value: overallStats.totalStudents || 0,
      icon: SchoolIcon,
      color: '#1B365D',
      gradient: 'linear-gradient(135deg, #1B365D 0%, #2C5F8D 100%)'
    },
    {
      title: 'Placed Students',
      value: overallStats.placedStudents || 0,
      icon: TrendingUpIcon,
      color: '#28A745',
      gradient: 'linear-gradient(135deg, #28A745 0%, #1E7E34 100%)'
    },
    {
      title: 'Placement Rate',
      value: `${overallStats.placementRate || 0}%`,
      icon: AssessmentIcon,
      color: '#2196F3',
      gradient: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)'
    },
    {
      title: 'Average Package',
      value: `${overallStats.averagePackage || 0} LPA`,
      icon: MoneyIcon,
      color: '#FF9800',
      gradient: 'linear-gradient(135deg, #FF9800 0%, #F57C00 100%)'
    },
    {
      title: 'Highest Package',
      value: `${overallStats.highestPackage || 0} LPA`,
      icon: TrendingUpIcon,
      color: '#9C27B0',
      gradient: 'linear-gradient(135deg, #9C27B0 0%, #7B1FA2 100%)'
    },
    {
      title: 'Unplaced Students',
      value: overallStats.unplacedStudents || 0,
      icon: SchoolIcon,
      color: '#F44336',
      gradient: 'linear-gradient(135deg, #F44336 0%, #D32F2F 100%)'
    }
  ];

  return (
    <Box sx={{ width: '100%', p: 3 }}>
      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Hero Section */}
      <Box
        sx={{
          background: (theme) => theme.palette.mode === 'dark'
            ? 'linear-gradient(135deg, rgba(96, 165, 250, 0.15) 0%, rgba(52, 211, 153, 0.15) 100%)'
            : 'linear-gradient(135deg, #1B365D 0%, #2C5F8D 100%)',
          borderRadius: 3,
          p: 4,
          mb: 3,
          boxShadow: (theme) => theme.palette.mode === 'dark'
            ? '0 8px 32px rgba(0, 0, 0, 0.4)'
            : '0 8px 32px rgba(27, 54, 93, 0.4)'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: (theme) => theme.palette.mode === 'dark'
                ? 'rgba(96, 165, 250, 0.2)'
                : 'rgba(255, 255, 255, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: (theme) => theme.palette.mode === 'dark'
                ? '2px solid rgba(96, 165, 250, 0.3)'
                : '2px solid rgba(255, 255, 255, 0.3)'
            }}
          >
            <AssessmentIcon sx={{ fontSize: 40, color: '#fff' }} />
          </Box>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 0.5 }}>
              College Analytics
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
              Overall placement statistics and department-wise performance
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Overall Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {overallStatCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                elevation={0}
                sx={{
                  height: '100%',
                  background: card.gradient,
                  color: '#fff',
                  position: 'relative',
                  overflow: 'hidden',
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
                    <Typography variant="h3" fontWeight={700}>
                      {card.value}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ opacity: 0.95, fontWeight: 500 }}>
                    {card.title}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Grid container spacing={3}>
        {/* Department-wise Analytics */}
        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <SchoolIcon sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6" fontWeight={600}>Department-wise Statistics</Typography>
            </Box>
            <Divider sx={{ mb: 2 }} />
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Department</strong></TableCell>
                    <TableCell align="center"><strong>Total Students</strong></TableCell>
                    <TableCell align="center"><strong>Placed</strong></TableCell>
                    <TableCell align="center"><strong>Placement Rate</strong></TableCell>
                    <TableCell align="center"><strong>Avg Package</strong></TableCell>
                    <TableCell align="center"><strong>Highest Package</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {deptAnalytics.length > 0 ? (
                    deptAnalytics.map((dept, idx) => (
                      <TableRow key={idx} hover>
                        <TableCell>{dept.department}</TableCell>
                        <TableCell align="center">{dept.totalStudents}</TableCell>
                        <TableCell align="center">{dept.placedStudents}</TableCell>
                        <TableCell align="center">
                          <Chip
                            label={`${dept.placementRate}%`}
                            size="small"
                            sx={{
                              bgcolor: dept.placementRate >= 70 ? '#28A745' : dept.placementRate >= 50 ? '#FFC107' : '#F44336',
                              color: '#fff',
                              fontWeight: 600
                            }}
                          />
                        </TableCell>
                        <TableCell align="center">{dept.averagePackage} LPA</TableCell>
                        <TableCell align="center"><strong>{dept.highestPackage} LPA</strong></TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        <Typography color="text.secondary" py={4}>No data available</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Package Distribution */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <PieChartIcon sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6" fontWeight={600}>Package Distribution</Typography>
            </Box>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Card elevation={0} sx={{ bgcolor: '#E3F2FD', p: 2 }}>
                  <Typography variant="h4" fontWeight={700} color="primary">
                    {pkgDistribution.range_0_5 || 0}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">0-5 LPA</Typography>
                </Card>
              </Grid>
              <Grid item xs={12}>
                <Card elevation={0} sx={{ bgcolor: '#FFF3E0', p: 2 }}>
                  <Typography variant="h4" fontWeight={700} color="warning.dark">
                    {pkgDistribution.range_5_10 || 0}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">5-10 LPA</Typography>
                </Card>
              </Grid>
              <Grid item xs={12}>
                <Card elevation={0} sx={{ bgcolor: '#E8F5E9', p: 2 }}>
                  <Typography variant="h4" fontWeight={700} color="success.dark">
                    {pkgDistribution.range_10_plus || 0}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">10+ LPA</Typography>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Top Recruiters */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <BusinessIcon sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6" fontWeight={600}>Top Recruiters</Typography>
            </Box>
            <Divider sx={{ mb: 2 }} />
            {topRecruiters.length > 0 ? (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Rank</strong></TableCell>
                      <TableCell><strong>Company</strong></TableCell>
                      <TableCell align="center"><strong>Placements</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {topRecruiters.map((recruiter, idx) => (
                      <TableRow key={idx} hover>
                        <TableCell>
                          <Chip
                            label={idx + 1}
                            size="small"
                            sx={{
                              bgcolor: idx < 3 ? '#FFD700' : 'grey.300',
                              color: idx < 3 ? '#000' : 'text.primary',
                              fontWeight: 600
                            }}
                          />
                        </TableCell>
                        <TableCell>{recruiter.company}</TableCell>
                        <TableCell align="center">
                          <strong>{recruiter.placementsCount}</strong>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Typography color="text.secondary" align="center" py={4}>
                No data available
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
