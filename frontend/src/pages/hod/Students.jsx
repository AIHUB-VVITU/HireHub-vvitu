import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  CircularProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Grid
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  People as PeopleIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  Email as EmailIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { getDepartmentStudents, getStudentDetails } from '../../services/hodService';
import toast from 'react-hot-toast';
import {
  pageContainerStyle,
  heroSectionStyle,
  SPACING,
  BORDERS,
  TYPOGRAPHY_SCALE,
  getStatusColor,
  statsCardItemStyle,
  tableContainerStyle,
  filterBarStyle,
  buttonGroupStyle
} from '../../theme/designSystem';

export default function Students() {
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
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
    fetchStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter !== 'all') params.status = statusFilter;

      const response = await getDepartmentStudents(params);
      setStudents(response.students || []);
      setError(null);
    } catch (error) {
      console.error('Failed to fetch students:', error);
      setError(error.message || 'Failed to load students');
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleViewStudent = async (studentId) => {
    try {
      const response = await getStudentDetails(studentId);
      setSelectedStudent(response.student);
      setDialogOpen(true);
    } catch (error) {
      console.error('Failed to fetch student details:', error);
      toast.error('Failed to load student details');
    }
  };

  const handleExportStudents = () => {
    try {
      // Create CSV content
      const headers = ['Roll Number', 'Name', 'CGPA', 'Status', 'Counselor', 'Applied Drives'];
      const rows = students.map(s => [
        s.rollNumber,
        `${s.firstName} ${s.lastName}`,
        s.cgpa?.toFixed(2) || 'N/A',
        s.placementStatus,
        s.counselor?.name || 'Unassigned',
        s.appliedDrives
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      // Create download link
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `students_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);

      toast.success('Students data exported successfully');
    } catch (error) {
      console.error('Failed to export students:', error);
      toast.error('Failed to export data');
    }
  };

  const handleRefresh = () => {
    fetchStudents();
    toast.success('Data refreshed');
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress size={60} />
      </Box>
    );
  }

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
            }}
          >
            <PeopleIcon sx={{ fontSize: { xs: 32, md: 40 }, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ ...TYPOGRAPHY_SCALE.pageTitle, color: '#fff' }}>
              Department Students
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
              Manage and monitor student progress • {currentTime.toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Stats Summary */}
      <Grid container spacing={SPACING.cardGrid} sx={SPACING.section}>
        <Grid item xs={12} sm={6} md={4}>
          <Paper
            elevation={0}
            sx={(theme) => ({
              ...BORDERS.card(theme),
              p: 2,
              textAlign: 'center',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: 2
              }
            })}
          >
            <PeopleIcon sx={{ fontSize: 32, color: 'primary.main', mb: 0.5 }} />
            <Typography {...TYPOGRAPHY_SCALE.statValue} color="primary.main">
              {students.length}
            </Typography>
            <Typography {...TYPOGRAPHY_SCALE.statLabel}>
              Total Students
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Paper
            elevation={0}
            sx={(theme) => ({
              ...BORDERS.card(theme),
              p: 2,
              textAlign: 'center',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: 2
              }
            })}
          >
            <CheckCircleIcon sx={{ fontSize: 32, color: 'success.main', mb: 0.5 }} />
            <Typography {...TYPOGRAPHY_SCALE.statValue} color="success.main">
              {students.filter(s => s.placementStatus === 'placed').length}
            </Typography>
            <Typography {...TYPOGRAPHY_SCALE.statLabel}>
              Placed Students
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Paper
            elevation={0}
            sx={(theme) => ({
              ...BORDERS.card(theme),
              p: 2,
              textAlign: 'center',
              transition: 'all 0.2s ease',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: 2
              }
            })}
          >
            <SearchIcon sx={{ fontSize: 32, color: 'info.main', mb: 0.5 }} />
            <Typography {...TYPOGRAPHY_SCALE.statValue} color="info.main">
              {students.filter(s => s.placementStatus === 'unplaced').length}
            </Typography>
            <Typography {...TYPOGRAPHY_SCALE.statLabel}>
              Seeking Placement
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Filters */}
      <Box sx={filterBarStyle}>
        <TextField
          label="Search by Name or Roll Number"
          variant="outlined"
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flexGrow: 1, minWidth: 250, maxWidth: 400 }}
          InputProps={{
            endAdornment: <SearchIcon color="action" />
          }}
          aria-label="Search students by name or roll number"
        />
        <TextField
          select
          label="Status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          size="small"
          sx={{ width: 200 }}
          aria-label="Filter students by status"
        >
          <MenuItem value="all">All</MenuItem>
          <MenuItem value="active">Active</MenuItem>
          <MenuItem value="placed">Placed</MenuItem>
          <MenuItem value="unplaced">Unplaced</MenuItem>
        </TextField>

        {/* Action Buttons */}
        <Box sx={{ ...buttonGroupStyle, ml: 'auto' }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            size="small"
            aria-label="Refresh student data"
          >
            Refresh
          </Button>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleExportStudents}
            size="small"
            disabled={students.length === 0}
            aria-label="Export students data as CSV"
          >
            Export
          </Button>
        </Box>
      </Box>

      {/* Students Table */}
      <TableContainer component={Paper} sx={(theme) => tableContainerStyle(theme)}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Roll Number</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>CGPA</TableCell>
              <TableCell align="center" sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Counselor</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>Applied</TableCell>
              <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
                    No students found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
                <TableRow key={student.id} hover>
                  <TableCell>{student.rollNumber}</TableCell>
                  <TableCell>
                    {student.firstName} {student.lastName}
                  </TableCell>
                  <TableCell align="right">{student.cgpa?.toFixed(2) || 'N/A'}</TableCell>
                  <TableCell align="center">
                    <Chip
                      label={student.placementStatus}
                      size="small"
                      color={getStatusColor(student.placementStatus)}
                    />
                  </TableCell>
                  <TableCell>
                    {student.counselor ? (
                      <Typography variant="body2">
                        {student.counselor.name}
                      </Typography>
                    ) : (
                      <Chip label="Unassigned" size="small" variant="outlined" />
                    )}
                  </TableCell>
                  <TableCell align="right">{student.appliedDrives} drives</TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => handleViewStudent(student.id)}
                      aria-label={`View details for ${student.firstName} ${student.lastName}`}
                    >
                      <VisibilityIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Student Details Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
        aria-labelledby="student-details-dialog"
      >
        <DialogTitle id="student-details-dialog">Student Details</DialogTitle>
        <DialogContent>
          {selectedStudent && (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Name</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedStudent.firstName} {selectedStudent.lastName}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Roll Number</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedStudent.rollNumber}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Email</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedStudent.email}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">CGPA</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedStudent.cgpa?.toFixed(2) || 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Branch</Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    {selectedStudent.branch}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Status</Typography>
                  <Chip
                    label={selectedStudent.placementStatus}
                    size="small"
                    color={getStatusColor(selectedStudent.placementStatus)}
                    sx={{ mt: 0.5 }}
                  />
                </Grid>
                {selectedStudent.counselor && (
                  <>
                    <Grid item xs={12}>
                      <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>Counselor Information</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Counselor Name</Typography>
                      <Typography variant="body1">
                        {selectedStudent.counselor.name}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Contact</Typography>
                      <Typography variant="body1">
                        {selectedStudent.counselor.email}
                      </Typography>
                    </Grid>
                  </>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
