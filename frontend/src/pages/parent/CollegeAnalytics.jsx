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
  Divider,
  useTheme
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
import {
  pageBackgroundStyle,
  heroSectionStyle,
  elevatedSurfaceStyle,
  interactiveLiftStyle,
} from '../../theme/designSystem';

export default function CollegeAnalytics() {
  const theme = useTheme();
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
      <Box sx={pageBackgroundStyle(theme)}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress size={60} />
        </Box>
      </Box>
    );
  }

  const overallStats = analyticsData?.overallStats || {};
  const deptAnalytics = analyticsData?.departmentAnalytics || [];
  const pkgDistribution = analyticsData?.packageDistribution || {};
  const topRecruiters = analyticsData?.topRecruiters || [];

  return (
    <Box sx={pageBackgroundStyle(theme)}>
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
          ...heroSectionStyle(theme),
          px: 4,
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
            <Box sx={{ mt: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip label={`Placement Rate: ${overallStats.placementRate || 0}%`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Avg Package: ${overallStats.averagePackage || 0} LPA`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Highest: ${overallStats.highestPackage || 0} LPA`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Total Students: ${overallStats.totalStudents || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Placed: ${overallStats.placedStudents || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Unplaced: ${overallStats.unplacedStudents || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
            </Box>
          </Box>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Department-wise Analytics */}
        <Grid item xs={12}>
          <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 3 }}>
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
          <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 3, height: '100%' }}>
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
          <Paper sx={{ ...elevatedSurfaceStyle(theme), p: 3, height: '100%' }}>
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
    </Box>
  );
}
