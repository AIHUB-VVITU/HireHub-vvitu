import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  TextField,
  InputAdornment,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Divider
} from '@mui/material';
import {
  Search as SearchIcon,
  Assignment as AssignmentIcon,
  Close as CloseIcon,
  Business as BusinessIcon,
  Work as WorkIcon,
  AttachMoney as MoneyIcon,
  CalendarToday as CalendarIcon
} from '@mui/icons-material';
import { getChildApplications, getApplicationDetails } from '../../services/parentService';
import toast from 'react-hot-toast';

export default function Applications() {
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);
  const [filteredApps, setFilteredApps] = useState([]);
  const [currentTab, setCurrentTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  const statusFilters = ['all', 'pending', 'shortlisted', 'selected', 'rejected'];

  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    filterApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTab, searchQuery, applications]);

  const fetchApplications = async () => {
    try {
      const response = await getChildApplications();
      if (response.success) {
        setApplications(response.applications || []);
        setError(null);
      }
    } catch (error) {
      console.error('Failed to fetch applications:', error);
      setError(error.message || 'Failed to load applications');
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const filterApplications = () => {
    let filtered = applications;

    // Filter by status tab
    if (currentTab !== 0) {
      const status = statusFilters[currentTab];
      filtered = filtered.filter(app => app.status.toLowerCase() === status);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(app =>
        app.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.role.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredApps(filtered);
  };

  const handleViewDetails = async (appId) => {
    setDetailLoading(true);
    setDetailDialogOpen(true);
    try {
      const response = await getApplicationDetails(appId);
      if (response.success) {
        setSelectedApp(response);
      }
    } catch (error) {
      console.error('Failed to fetch application details:', error);
      toast.error('Failed to load application details');
      setDetailDialogOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const statusColors = {
      selected: '#28A745',
      shortlisted: '#2196F3',
      pending: '#FFC107',
      'in-review': '#FF9800',
      rejected: '#F44336'
    };
    return statusColors[status?.toLowerCase()] || '#6C757D';
  };

  const getStatusCount = (status) => {
    if (status === 'all') return applications.length;
    return applications.filter(app => app.status.toLowerCase() === status).length;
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
            <AssignmentIcon sx={{ fontSize: 40, color: '#fff' }} />
          </Box>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 0.5 }}>
              Applications Tracking
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
              Monitor your child's job applications and their status
            </Typography>
          </Box>
        </Box>
      </Box>

      <Paper elevation={2} sx={{ p: 3 }}>
        {/* Search and Filter */}
        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            placeholder="Search by company or role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
              endAdornment: searchQuery && (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setSearchQuery('')}>
                    <CloseIcon />
                  </IconButton>
                </InputAdornment>
              )
            }}
          />
        </Box>

        {/* Status Tabs */}
        <Tabs
          value={currentTab}
          onChange={(e, newValue) => setCurrentTab(newValue)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
        >
          {statusFilters.map((status) => (
            <Tab
              key={status}
              label={`${status.toUpperCase()} (${getStatusCount(status)})`}
            />
          ))}
        </Tabs>

        {/* Applications Table */}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Company</strong></TableCell>
                <TableCell><strong>Role</strong></TableCell>
                <TableCell><strong>Package</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
                <TableCell><strong>Applied Date</strong></TableCell>
                <TableCell><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredApps.length > 0 ? (
                filteredApps.map((app) => (
                  <TableRow key={app.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <BusinessIcon color="action" />
                        {app.companyName}
                      </Box>
                    </TableCell>
                    <TableCell>{app.role}</TableCell>
                    <TableCell>{app.package}</TableCell>
                    <TableCell>
                      <Chip
                        label={app.status.toUpperCase()}
                        size="small"
                        sx={{
                          bgcolor: getStatusColor(app.status),
                          color: '#fff',
                          fontWeight: 600
                        }}
                      />
                    </TableCell>
                    <TableCell>{new Date(app.appliedDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => handleViewDetails(app.id)}
                      >
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography color="text.secondary" py={4}>
                      No applications found
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Application Detail Dialog */}
      <Dialog
        open={detailDialogOpen}
        onClose={() => setDetailDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={600}>Application Details</Typography>
            <IconButton onClick={() => setDetailDialogOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {detailLoading ? (
            <Box display="flex" justifyContent="center" py={4}>
              <CircularProgress />
            </Box>
          ) : selectedApp ? (
            <>
              {/* Application Info */}
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Company</Typography>
                  <Typography variant="body1" fontWeight={600}>{selectedApp.application?.companyName}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Role</Typography>
                  <Typography variant="body1" fontWeight={600}>{selectedApp.application?.role}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Package</Typography>
                  <Typography variant="body1" fontWeight={600}>{selectedApp.application?.package}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                  <Chip
                    label={selectedApp.application?.status.toUpperCase()}
                    size="small"
                    sx={{
                      bgcolor: getStatusColor(selectedApp.application?.status),
                      color: '#fff',
                      fontWeight: 600,
                      mt: 0.5
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">Applied Date</Typography>
                  <Typography variant="body1">{new Date(selectedApp.application?.appliedDate).toLocaleString()}</Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              {/* Drive Details */}
              <Typography variant="h6" fontWeight={600} mb={2}>Drive Details</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">Description</Typography>
                  <Typography variant="body2">{selectedApp.driveDetails?.description || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Location</Typography>
                  <Typography variant="body1">{selectedApp.driveDetails?.location || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">Job Type</Typography>
                  <Typography variant="body1">{selectedApp.driveDetails?.jobType || 'N/A'}</Typography>
                </Grid>
                {selectedApp.driveDetails?.eligibilityCriteria && (
                  <>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" color="text.secondary">Eligibility Criteria</Typography>
                      <Typography variant="body2">
                        CGPA: {selectedApp.driveDetails.eligibilityCriteria.cgpa || 'N/A'}
                        {selectedApp.driveDetails.eligibilityCriteria.backlogs && ` | Max Backlogs: ${selectedApp.driveDetails.eligibilityCriteria.backlogs}`}
                      </Typography>
                    </Grid>
                  </>
                )}
              </Grid>
            </>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialogOpen(false)} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
