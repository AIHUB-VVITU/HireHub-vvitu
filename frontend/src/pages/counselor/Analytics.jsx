import { useState, useEffect } from "react";
import {
  Box,
  Container,
  Paper,
  Typography,
  Chip,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
} from "@mui/material";
import {
  TrendingUp,
  Business,
  School,
  Assessment as AssessmentIcon,
} from "@mui/icons-material";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { getCounselorAnalytics } from '../../services/counselorService';
import toast from 'react-hot-toast';

export default function CounselorAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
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
    try {
      const response = await getCounselorAnalytics();
      if (response.success) {
        setAnalytics(response);
        setError(null);
      }
    } catch (error) {
      console.error("Error fetching analytics:", error);
      setError(error.message || "Failed to load analytics");
      toast.error("Failed to load analytics");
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
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: (theme) => theme.palette.mode === 'dark'
              ? 'radial-gradient(circle at 50% 50%, rgba(96, 165, 250, 0.1) 0%, transparent 50%)'
              : 'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)',
            pointerEvents: 'none'
          }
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
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
            }}
          >
            <AssessmentIcon sx={{ fontSize: 40, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 0.5 }}>
              Counselor Analytics
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
              Comprehensive placement statistics and counseling insights • {currentTime.toLocaleDateString('en-IN', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </Typography>
            <Box sx={{ mt: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip label={`Sessions: ${analytics?.sessionEffectiveness?.totalSessions || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Completed: ${analytics?.sessionEffectiveness?.completedSessions || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Completion Rate: ${analytics?.sessionEffectiveness?.completionRate || 0}%`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Cancelled: ${analytics?.sessionEffectiveness?.cancelledSessions || 0}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Placement with Sessions: ${analytics?.sessionEffectiveness?.placementRateWithSessions || 0}%`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
              <Chip label={`Placement without Sessions: ${analytics?.sessionEffectiveness?.placementRateWithoutSessions || 0}%`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} />
            </Box>
          </Box>
        </Box>
      </Box>

      <Container maxWidth="xl" sx={{ px: 0 }}>

        {/* Placement Trends */}
        <Paper sx={{ padding: 3, mb: 4 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            <TrendingUp sx={{ verticalAlign: "middle", mr: 1 }} />
            Placement Trends (Last 6 Months)
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics?.placementTrends || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="placements"
                stroke="#667eea"
                strokeWidth={2}
                name="Placements"
              />
            </LineChart>
          </ResponsiveContainer>
        </Paper>

        {/* Top Companies */}
        {analytics?.topCompanies && analytics.topCompanies.length > 0 && (
          <Paper sx={{ padding: 3, mb: 4 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              <Business sx={{ verticalAlign: "middle", mr: 1 }} />
              Top Recruiting Companies
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.topCompanies}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="company" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="placements" fill="#667eea" name="Placements" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        )}

        {/* Branch-wise Statistics */}
        {analytics?.branchWiseStats && analytics.branchWiseStats.length > 0 && (
          <Paper sx={{ padding: 3 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              <School sx={{ verticalAlign: "middle", mr: 1 }} />
              Branch-wise Performance
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Branch</strong></TableCell>
                    <TableCell><strong>Total Students</strong></TableCell>
                    <TableCell><strong>Placed</strong></TableCell>
                    <TableCell><strong>Placement Rate</strong></TableCell>
                    <TableCell><strong>Average CGPA</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {analytics.branchWiseStats.map((branch, index) => (
                    <TableRow key={index}>
                      <TableCell>{branch.branch}</TableCell>
                      <TableCell>{branch.totalStudents}</TableCell>
                      <TableCell>{branch.placedStudents}</TableCell>
                      <TableCell>
                        <Typography
                          fontWeight="bold"
                          color={
                            branch.placementRate >= 70
                              ? "success.main"
                              : branch.placementRate >= 50
                              ? "warning.main"
                              : "error.main"
                          }
                        >
                          {branch.placementRate}%
                        </Typography>
                      </TableCell>
                      <TableCell>{branch.averageCGPA}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        )}
      </Container>
    </Box>
  );
}
