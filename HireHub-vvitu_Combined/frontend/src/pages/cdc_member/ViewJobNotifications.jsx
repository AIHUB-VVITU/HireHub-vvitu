import { useState, useEffect } from 'react';
import {
  Container,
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
  IconButton,
  Button,
  TextField,
  InputAdornment,
  Stack,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Divider,
  Tabs,
  Tab,
  TablePagination,
  CircularProgress,
  Alert
} from '@mui/material';
import EmptyState from '../../components/common/EmptyState';
import { TableSkeleton, CardSkeleton } from '../../components/common/LoadingSkeleton';
import {
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Add as AddIcon,
  Business as BusinessIcon,
  People as PeopleIcon,
  Assignment as AssignmentIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  getAllNotifications, 
  deleteNotification as deleteNotificationAPI 
} from '../../services/jobNotificationService';

const ViewJobNotifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [notificationToDelete, setNotificationToDelete] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch notifications from API
  useEffect(() => {
    fetchNotifications();
  }, [statusFilter]);

  const fetchNotifications = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = {
        limit: 1000  // Request all drives
      };
      if (statusFilter !== 'All') {
        params.status = statusFilter;
      }
      const response = await getAllNotifications(params);
      // Backend returns: { success: true, data: { notifications: [...], pagination: {...} } }
      const notificationsList = response?.data?.notifications || [];
      setNotifications(Array.isArray(notificationsList) ? notificationsList : []);
    } catch (err) {
      setError(err.message || 'Failed to load notifications');
      toast.error(`Failed to load notifications: ${err.message}`);
      setNotifications([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewDetails = (notification) => {
    navigate(`/cdc/jobs/${notification.id}`);
  };

  const handleCloseDetails = () => {
    setDetailsOpen(false);
    setSelectedNotification(null);
  };

  const handleEdit = (id) => {
    navigate(`/cdc/edit-job-notification/${id}`);
  };

  const handleDelete = (id) => {
    setNotificationToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (notificationToDelete) {
      try {
        await deleteNotificationAPI(notificationToDelete);
        toast.success('Notification deleted successfully');
        // Remove from local state
        setNotifications(prev => prev.filter(n => n.id !== notificationToDelete));
        setDeleteDialogOpen(false);
        setNotificationToDelete(null);
      } catch (err) {
        toast.error(`Failed to delete: ${err.message}`);
      }
    }
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setNotificationToDelete(null);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleStatusFilterChange = (event, newValue) => {
    setStatusFilter(newValue);
    setPage(0);
  };

  // Filter notifications by status and search
  const filteredNotifications = notifications
    .filter(notification => {
      const matchesSearch = 
        notification.jobRole.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.location.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'All' || notification.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });

  // Paginate filtered notifications
  const paginatedNotifications = filteredNotifications.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'success';
      case 'Closed':
        return 'error';
      case 'Draft':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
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
        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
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
              <AssignmentIcon sx={{ fontSize: 40, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 0.5 }}>
                Job Notifications
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                Manage all placement drive notifications
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/cdc/create-job')}
            size="large"
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              color: '#fff',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              '&:hover': {
                bgcolor: 'rgba(255, 255, 255, 0.3)',
              }
            }}
          >
            Create New Notification
          </Button>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Paper elevation={2} sx={{ p: 3, textAlign: 'center' }}>
            <BusinessIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 600 }}>
              {notifications.length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total Notifications
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper elevation={2} sx={{ p: 3, textAlign: 'center' }}>
            <AssignmentIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 600 }}>
              {notifications.filter(n => n.status === 'Active').length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Active Drives
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Paper elevation={2} sx={{ p: 3, textAlign: 'center' }}>
            <PeopleIcon sx={{ fontSize: 40, color: 'info.main', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 600 }}>
              {notifications.reduce((sum, n) => {
                // Handle applicants field: could be array, number, or undefined
                const applicantCount = Array.isArray(n.applicants) 
                  ? n.applicants.length 
                  : (typeof n.applicants === 'number' ? n.applicants : 0);
                return sum + applicantCount;
              }, 0)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total Applicants
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Status Filter Tabs */}
      <Paper elevation={2} sx={{ mb: 3 }}>
        <Tabs
          value={statusFilter}
          onChange={handleStatusFilterChange}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="All" value="All" />
          <Tab label="Active" value="Active" />
          <Tab label="Closed" value="Closed" />
          <Tab label="Draft" value="Draft" />
        </Tabs>
      </Paper>

      {/* Search Bar */}
      <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search by job role, company, or location..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      {/* Notifications Table */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      {isLoading ? (
        <TableSkeleton rows={rowsPerPage} columns={7} />
      ) : filteredNotifications.length === 0 ? (
        <Paper elevation={2} sx={{ p: 4 }}>
          <EmptyState
            title="No Job Notifications Found"
            message={searchQuery || statusFilter !== 'All' 
              ? "Try adjusting your search or filter criteria" 
              : "Get started by creating your first job notification"}
            actionLabel="Create Job Notification"
            onAction={() => navigate('/cdc/create-job')}
          />
        </Paper>
      ) : (
        <TableContainer component={Paper} elevation={2}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                <TableCell sx={{ color: 'primary.contrastText', fontWeight: 600 }}>Job Role</TableCell>
                <TableCell sx={{ color: 'primary.contrastText', fontWeight: 600 }}>Company</TableCell>
                <TableCell sx={{ color: 'primary.contrastText', fontWeight: 600 }}>Location</TableCell>
                <TableCell sx={{ color: 'primary.contrastText', fontWeight: 600 }}>Salary Range</TableCell>
                <TableCell sx={{ color: 'primary.contrastText', fontWeight: 600 }}>Application Deadline</TableCell>
                <TableCell sx={{ color: 'primary.contrastText', fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ color: 'primary.contrastText', fontWeight: 600 }} align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedNotifications.map((notification) => (
                <TableRow
                  key={notification.id}
                  hover
                  sx={{ '&:hover': { bgcolor: 'action.hover' } }}
                >
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {notification.jobRole}
                    </Typography>
                  </TableCell>
                  <TableCell>{notification.company}</TableCell>
                  <TableCell>{notification.location || 'N/A'}</TableCell>
                  <TableCell>{notification.salaryRange || 'N/A'}</TableCell>
                  <TableCell>
                    {notification.applicationDeadline 
                      ? new Date(notification.applicationDeadline).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })
                      : 'N/A'
                    }
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={notification.status}
                      color={getStatusColor(notification.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Stack direction="row" spacing={1} justifyContent="center">
                      <Tooltip title="View Details">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleViewDetails(notification)}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          color="info"
                          onClick={() => handleEdit(notification.id)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(notification.id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredNotifications.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </TableContainer>
      )}

      {/* Details Dialog */}
      <Dialog
        open={detailsOpen}
        onClose={handleCloseDetails}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            Job Notification Details
          </Typography>
        </DialogTitle>
        <DialogContent dividers>
          {selectedNotification && (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="h6" color="primary" gutterBottom>
                    {selectedNotification.jobRole}
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Company
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedNotification.company}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Location
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedNotification.location}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Salary
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedNotification.salary}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Posted Date
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {new Date(selectedNotification.postedDate).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Status
                  </Typography>
                  <Chip
                    label={selectedNotification.status}
                    color={getStatusColor(selectedNotification.status)}
                    size="small"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Total Applicants
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {Array.isArray(selectedNotification.applicants) 
                      ? selectedNotification.applicants.length 
                      : (typeof selectedNotification.applicants === 'number' 
                        ? selectedNotification.applicants 
                        : 0)}
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    CDC Member
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedNotification.cdcMember}
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Additional Information
                  </Typography>
                  <Typography variant="body2">
                    This section will display drive details, company details, student-related data, 
                    and other essential components required for placement drives.
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetails}>Close</Button>
          <Button
            variant="contained"
            onClick={() => {
              handleCloseDetails();
              handleEdit(selectedNotification.id);
            }}
          >
            Edit Notification
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCancelDelete}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Delete Job Notification?</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this job notification? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDelete} color="inherit">
            Cancel
          </Button>
          <Button onClick={handleConfirmDelete} variant="contained" color="error" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ViewJobNotifications;
