import { useState, useEffect, useMemo } from 'react';
import {
  Container,
  Box,
  Paper,
  Typography,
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
  useTheme,
  alpha,
  ToggleButtonGroup,
  ToggleButton,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Popover
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Add as AddIcon,
  Business as BusinessIcon,
  People as PeopleIcon,
  Assignment as AssignmentIcon,
  Info as InfoIcon,
  CalendarToday as CalendarTodayIcon,
  LocationOn as LocationOnIcon,
  ViewList,
  TableChart,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Schedule as ScheduleIcon,
  FiberNew as FiberNewIcon,
  History as HistoryIcon,
  FilterList as FilterListIcon,
  Clear as ClearIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  getAllNotifications,
  deleteNotification as deleteNotificationAPI
} from '../../services/jobNotificationService';
import {
  pageContainerStyle,
  pageBackgroundStyle,
  heroSectionStyle,
  SPACING,
  BORDERS,
  TYPOGRAPHY_SCALE
} from '../../theme/designSystem';
import { formatDate, formatDeadline } from '../../utils/dateFormatter';
import EmptyState from '../../components/common/EmptyState';

const ViewJobNotifications = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [notificationToDelete, setNotificationToDelete] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('list');
  const [sortBy, setSortBy] = useState('deadline');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');
  const [sortAnchor, setSortAnchor] = useState(null);

  // Fetch notifications from API
  useEffect(() => {
    fetchNotifications();
  }, []);

  const normalizeStatus = (status) => {
    const statusMap = {
      'Pending': 'Pending Approval',
      'Approved': 'Active',
      'Completed': 'Closed',
      'Active': 'Active',
      'Pending Approval': 'Pending Approval',
      'Closed': 'Closed',
      'Draft': 'Draft',
      'Rejected': 'Rejected'
    };
    return statusMap[status] || status;
  };

  const fetchNotifications = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getAllNotifications({ limit: 1000 });
      const notificationsList = response?.data?.notifications || [];
      const normalizedNotifications = Array.isArray(notificationsList)
        ? notificationsList.map(n => ({
            ...n,
            status: normalizeStatus(n.status)
          }))
        : [];
      setNotifications(normalizedNotifications);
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
        toast.success('Drive deleted successfully');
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

  const handleStatusFilterChange = (event, newValue) => {
    if (newValue) {
      setStatusFilter(newValue);
    }
  };

  // Sort Options
  const sortOptions = [
    { value: 'deadline', label: 'Deadline', sublabel: 'Early First', icon: <ScheduleIcon />, color: '#1976d2' },
    { value: 'deadlineLate', label: 'Deadline', sublabel: 'Late First', icon: <ScheduleIcon />, color: '#1976d2' },
    { value: 'recent', label: 'Newest', sublabel: 'First', icon: <FiberNewIcon />, color: '#ed6c02' },
    { value: 'oldest', label: 'Oldest', sublabel: 'First', icon: <HistoryIcon />, color: '#ed6c02' },
  ];

  // Sorting function
  const sortNotifications = (toSort) => {
    const sorted = [...toSort];
    switch(sortBy) {
      case 'deadline':
        return sorted.sort((a, b) => new Date(a.applicationDeadline) - new Date(b.applicationDeadline));
      case 'deadlineLate':
        return sorted.sort((a, b) => new Date(b.applicationDeadline) - new Date(a.applicationDeadline));
      case 'recent':
        return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      case 'oldest':
        return sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      default:
        return sorted;
    }
  };

  // Filter and sort notifications
  const filteredNotifications = useMemo(() => {
    let filtered = notifications.filter(notification => {
      const matchesSearch =
        !searchQuery ||
        notification.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.jobRole?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.location?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'All' || notification.status === statusFilter;
      const matchesJobType = jobTypeFilter === 'All' || notification.jobType === jobTypeFilter;

      return matchesSearch && matchesStatus && matchesJobType;
    });

    return sortNotifications(filtered);
  }, [notifications, searchQuery, statusFilter, sortBy, jobTypeFilter]);

  // Get unique job types for filtering
  const uniqueJobTypes = useMemo(() => {
    const types = [...new Set(notifications.map(n => n.jobType).filter(Boolean))];
    return ['All', ...types.sort()];
  }, [notifications]);

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchQuery) count++;
    if (statusFilter !== 'All') count++;
    if (jobTypeFilter !== 'All') count++;
    if (sortBy !== 'deadline') count++;
    return count;
  }, [searchQuery, statusFilter, jobTypeFilter, sortBy]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setJobTypeFilter('All');
    setSortBy('deadline');
  };

  const handleSortClick = (event) => {
    setSortAnchor(event.currentTarget);
  };

  const handleSortClose = () => {
    setSortAnchor(null);
  };

  const handleSortSelect = (value) => {
    setSortBy(value);
    handleSortClose();
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Pending Approval': return 'warning';
      case 'Active': return 'success';
      case 'Closed': return 'info';
      case 'Draft': return 'default';
      case 'Rejected': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Pending Approval': return '⏳';
      case 'Active': return '✓';
      case 'Closed': return '✓✓';
      case 'Rejected': return '✗';
      default: return '?';
    }
  };

  // Job Card Component - Horizontal Layout
  const JobCard = ({ notification }) => (
    <Card
      variant="outlined"
      sx={{
        mb: 2,
        transition: 'all 0.3s',
        border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
        '&:hover': {
          boxShadow: 2,
          borderColor: 'primary.main'
        }
      }}
    >
      <CardContent sx={{ py: 2, px: 3, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', gap: 3, alignItems: 'center', flexWrap: 'nowrap' }}>
          {/* Company & Position */}
          <Box sx={{ flex: '1 1 250px', minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <BusinessIcon color="primary" fontSize="small" />
              <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem' }} noWrap>
                {notification.company}
              </Typography>
              <Chip
                label={getStatusIcon(notification.status) + ' ' + notification.status}
                color={getStatusColor(notification.status)}
                size="small"
                sx={{ fontWeight: 600, height: 24 }}
              />
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem' }} noWrap>
              {notification.jobRole}
            </Typography>
          </Box>

          {/* Job Type */}
          {notification.jobType && (
            <Box sx={{ flex: '0 0 90px', textAlign: 'center' }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {notification.jobType}
              </Typography>
              <Typography variant="caption" color="text.secondary">Type</Typography>
            </Box>
          )}

          {/* Deadline */}
          {notification.applicationDeadline && (
            <Box sx={{ flex: '0 0 140px' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <CalendarTodayIcon fontSize="small" color="action" sx={{ fontSize: 16 }} />
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {formatDate(notification.applicationDeadline)}
                </Typography>
              </Box>
            </Box>
          )}

          {/* Location */}
          {notification.location && (
            <Box sx={{ flex: '0 0 120px' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <LocationOnIcon fontSize="small" color="action" sx={{ fontSize: 16 }} />
                <Typography variant="body2" sx={{ fontWeight: 500 }} noWrap>
                  {notification.location}
                </Typography>
              </Box>
            </Box>
          )}

          {/* CDC-Specific Action Buttons */}
          <Box sx={{ flex: '0 0 auto', display: 'flex', gap: 1.5, ml: 'auto' }}>
            <Tooltip title="View in Detail">
              <IconButton
                size="small"
                color="primary"
                onClick={() => handleViewDetails(notification)}
              >
                <VisibilityIcon />
              </IconButton>
            </Tooltip>

            {notification.status === 'Pending Approval' && (
              <Tooltip title="Edit Drive">
                <IconButton
                  size="small"
                  color="info"
                  onClick={() => handleEdit(notification.id)}
                >
                  <EditIcon />
                </IconButton>
              </Tooltip>
            )}

            <Tooltip title="Delete Drive">
              <IconButton
                size="small"
                color="error"
                onClick={() => handleDelete(notification.id)}
              >
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  // Table View Component
  const TableView = () => (
    <TableContainer component={Paper} sx={{ maxHeight: 600 }}>
      <Table stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Company</TableCell>
            <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Position</TableCell>
            <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Job Type</TableCell>
            <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Salary</TableCell>
            <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Deadline</TableCell>
            <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Location</TableCell>
            <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Status</TableCell>
            <TableCell align="right" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredNotifications.map((notification) => (
            <TableRow key={notification.id} hover>
              <TableCell>{notification.company}</TableCell>
              <TableCell>{notification.jobRole}</TableCell>
              <TableCell>{notification.jobType}</TableCell>
              <TableCell>{notification.salaryRange}</TableCell>
              <TableCell>{formatDate(notification.applicationDeadline)}</TableCell>
              <TableCell>{notification.location || 'N/A'}</TableCell>
              <TableCell>
                <Chip
                  label={notification.status}
                  color={getStatusColor(notification.status)}
                  size="small"
                  variant="filled"
                />
              </TableCell>
              <TableCell align="right">
                <Tooltip title="View Details">
                  <IconButton
                    size="small"
                    onClick={() => handleViewDetails(notification)}
                  >
                    <VisibilityIcon />
                  </IconButton>
                </Tooltip>
                {notification.status === 'Pending Approval' && (
                  <Tooltip title="Edit">
                    <IconButton
                      size="small"
                      onClick={() => handleEdit(notification.id)}
                    >
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                )}
                <Tooltip title="Delete">
                  <IconButton
                    size="small"
                    onClick={() => handleDelete(notification.id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  if (isLoading) {
    return (
      <Box sx={pageBackgroundStyle(theme)}>
        <Container maxWidth="lg" sx={{ py: 6, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress size={60} />
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      {/* Hero Section */}
      <Box sx={heroSectionStyle(theme)}>
        <Box sx={{ maxWidth: 'lg', mx: 'auto', px: 3, position: 'relative', zIndex: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.2)' : 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(10px)',
                  border: theme.palette.mode === 'dark' ? '2px solid rgba(96, 165, 250, 0.3)' : '2px solid rgba(255, 255, 255, 0.3)'
                }}
              >
                <BusinessIcon sx={{ fontSize: 48, color: theme.palette.mode === 'dark' ? '#60A5FA' : '#fff' }} />
              </Box>
              <Box>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 800,
                    color: theme.palette.mode === 'dark' ? '#fff' : '#fff',
                    textShadow: theme.palette.mode === 'dark' ? '0 2px 10px rgba(0,0,0,0.3)' : '0 2px 10px rgba(0,0,0,0.2)',
                    mb: 1
                  }}
                >
                  All Drives
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    color: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.95)',
                    fontWeight: 400
                  }}
                >
                  Manage placement drives and job notifications
                </Typography>
              </Box>
            </Box>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/cdc/create-job')}
              aria-label="Create new drive"
              sx={{
                bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.9)' : 'rgba(255, 255, 255, 0.95)',
                color: theme.palette.mode === 'dark' ? '#0A0E1A' : 'primary.main',
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 700,
                px: 3,
                '&:hover': {
                  bgcolor: theme.palette.mode === 'dark' ? '#60A5FA' : '#fff',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)'
                }
              }}
            >
              Create Drive
            </Button>
          </Box>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 'lg', mx: 'auto', px: 3, pb: 6 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Search and Advanced Filters */}
        <Paper
          sx={{
            p: 3,
            mb: 4,
            borderRadius: 3,
            bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.6)' : '#fff',
            border: theme.palette.mode === 'dark' ? '1px solid rgba(96, 165, 250, 0.1)' : '1px solid',
            borderColor: 'divider',
            boxShadow: theme.palette.mode === 'dark'
              ? '0 4px 20px rgba(0, 0, 0, 0.3)'
              : '0 2px 12px rgba(0, 0, 0, 0.08)'
          }}
        >
          {/* Filter Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <FilterListIcon color="primary" sx={{ fontSize: 24 }} />
              <Typography variant="h6" fontWeight={600}>Filters</Typography>
              {activeFilterCount > 0 && (
                <Chip
                  label={`${activeFilterCount} active`}
                  size="small"
                  color="primary"
                  sx={{ fontWeight: 500 }}
                />
              )}
            </Box>
            {activeFilterCount > 0 && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<ClearIcon />}
                onClick={handleClearFilters}
                sx={{ borderRadius: 1.5 }}
              >
                Clear All
              </Button>
            )}
          </Box>

          {/* Search Field - Full Width */}
          <TextField
            fullWidth
            placeholder="Search by company name, position, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              )
            }}
            sx={{
              mb: 3,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: theme.palette.mode === 'dark' ? 'rgba(10, 14, 26, 0.4)' : 'grey.50'
              }
            }}
          />

          {/* Filter Chips Grid */}
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 2 }}>
            {/* Status Filter */}
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, fontWeight: 600 }}>
                Status
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {['All', 'Active', 'Pending Approval', 'Draft', 'Closed'].map(status => (
                  <Chip
                    key={status}
                    label={status}
                    onClick={() => setStatusFilter(status)}
                    color={statusFilter === status ? 'primary' : 'default'}
                    variant={statusFilter === status ? 'filled' : 'outlined'}
                    size="small"
                    sx={{ fontSize: '0.75rem' }}
                  />
                ))}
              </Box>
            </Box>

            {/* Job Type Filter */}
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, fontWeight: 600 }}>
                Job Type
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {uniqueJobTypes.map(type => (
                  <Chip
                    key={type}
                    label={type}
                    onClick={() => setJobTypeFilter(type)}
                    color={jobTypeFilter === type ? 'primary' : 'default'}
                    variant={jobTypeFilter === type ? 'filled' : 'outlined'}
                    size="small"
                    sx={{ fontSize: '0.75rem' }}
                  />
                ))}
              </Box>
            </Box>
          </Box>
        </Paper>

        {/* Controls - Sort and View Mode */}
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
          flexWrap: 'wrap',
          gap: 2
        }}>
          <Typography variant="body1" color="text.secondary">
            Showing {filteredNotifications.length} {filteredNotifications.length === 1 ? 'drive' : 'drives'}
          </Typography>

          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            {/* Sort Button */}
            <Box>
              <Button
                variant="outlined"
                onClick={handleSortClick}
                endIcon={<KeyboardArrowDownIcon />}
                sx={{
                  minWidth: 200,
                  justifyContent: 'space-between',
                  textTransform: 'none',
                  fontWeight: 600,
                  borderColor: 'primary.main',
                  color: 'primary.main'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {sortOptions.find(opt => opt.value === sortBy)?.icon}
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Sort By | {sortOptions.find(opt => opt.value === sortBy)?.label}
                  </Typography>
                </Box>
              </Button>

              <Popover
                open={Boolean(sortAnchor)}
                anchorEl={sortAnchor}
                onClose={handleSortClose}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'left',
                }}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'left',
                }}
                sx={{ mt: 1 }}
              >
                <Paper sx={{ p: 2, minWidth: 300 }}>
                  <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: 1.5
                  }}>
                    {sortOptions.map((option) => {
                      const isActive = sortBy === option.value;
                      return (
                        <Button
                          key={option.value}
                          onClick={() => handleSortSelect(option.value)}
                          variant={isActive ? 'contained' : 'outlined'}
                          sx={{
                            height: 70,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: 0.5,
                            textTransform: 'none',
                            bgcolor: isActive ? 'primary.main' : 'transparent',
                            color: isActive ? 'white' : 'text.primary',
                            borderColor: isActive ? 'primary.main' : 'divider',
                            '&:hover': {
                              bgcolor: isActive ? 'primary.dark' : 'action.hover',
                              borderColor: isActive ? 'primary.dark' : 'primary.main',
                            }
                          }}
                        >
                          <Box sx={{
                            color: isActive ? 'white' : option.color,
                            display: 'flex',
                            alignItems: 'center'
                          }}>
                            {option.icon}
                          </Box>
                          <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.875rem' }}>
                            {option.label}
                          </Typography>
                          <Typography variant="caption" sx={{ fontSize: '0.7rem', opacity: 0.9 }}>
                            {option.sublabel}
                          </Typography>
                        </Button>
                      );
                    })}
                  </Box>
                </Paper>
              </Popover>
            </Box>

            {/* View Mode Toggle */}
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(e, newMode) => newMode && setViewMode(newMode)}
              size="small"
            >
              <ToggleButton value="list">
                <Tooltip title="Card View">
                  <ViewList />
                </Tooltip>
              </ToggleButton>
              <ToggleButton value="table">
                <Tooltip title="Table View">
                  <TableChart />
                </Tooltip>
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Box>

        {/* Drives List */}
        {filteredNotifications.length === 0 ? (
          <EmptyState
            icon="assignment"
            title={searchQuery ? "No Drives Found" : "No Drives Created"}
            message={searchQuery ? "No placement drives match your search. Try adjusting your filters." : "Create a new placement drive to get started."}
          />
        ) : viewMode === 'list' ? (
          filteredNotifications.map(notification => (
            <JobCard key={notification.id} notification={notification} />
          ))
        ) : (
          <TableView />
        )}
      </Box>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleCancelDelete}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this drive? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDelete}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ViewJobNotifications;
