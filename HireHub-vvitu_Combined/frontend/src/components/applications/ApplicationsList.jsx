import { useState } from 'react';
import {
  Box,
  Grid,
  Typography,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  ToggleButtonGroup,
  ToggleButton,
  Paper,
  Stack,
  Chip,
  Button,
  Pagination,
  useMediaQuery,
  useTheme,
  Checkbox
} from '@mui/material';
import {
  ViewList,
  Business,
  CalendarToday,
  ArrowForward
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import ApplicationCard from './ApplicationCard';
import AdvancedApplicationsSortPopover from './AdvancedApplicationsSortPopover';
import { Loading } from '../common/Loading';
import EmptyState from '../common/EmptyState';
import { StatusBadge } from '../common/StatusBadge';
import StatusChip from '../common/StatusChip';
import DeadlineProgressBar from '../common/DeadlineProgressBar';
import { formatDate } from '../../utils/dateFormatter';
import { useDebounce } from '../../utils/hooks/useDebounce';
import BulkActionBar from '../common/BulkActionBar';
import { useUIPreferences } from '../../context/UIPreferencesContext';
import toast from 'react-hot-toast';

const ApplicationsList = ({ applications, isLoading }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { density, animationsEnabled } = useUIPreferences();
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('all'); // all, lastWeek, lastMonth, last3Months
  const [viewMode, setViewMode] = useState('list'); // Only list view now (grid removed for simplicity)
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const itemsPerPage = density === 'compact' ? 15 : density === 'comfortable' ? 8 : 10;
  
  // Debounce search query for better performance
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  if (isLoading) return <Loading />;

  let filtered = applications || [];

  if (statusFilter !== 'all') {
    filtered = filtered.filter(app => app.status === statusFilter);
  }

  if (debouncedSearchQuery) {
    const q = debouncedSearchQuery.toLowerCase();
    filtered = filtered.filter(app =>
      app.company.toLowerCase().includes(q) ||
      app.position.toLowerCase().includes(q)
    );
  }

  // Date filter
  if (dateFilter !== 'all') {
    const now = new Date();
    const cutoffDays = dateFilter === 'lastWeek' ? 7 : dateFilter === 'lastMonth' ? 30 : 90;
    const cutoffDate = new Date(now.setDate(now.getDate() - cutoffDays));
    filtered = filtered.filter(app => new Date(app.appliedDate) >= cutoffDate);
  }

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'recent') return new Date(b.appliedDate) - new Date(a.appliedDate);
    if (sortBy === 'oldest') return new Date(a.appliedDate) - new Date(b.appliedDate);
    if (sortBy === 'company') return a.company.localeCompare(b.company);
    if (sortBy === 'status') return a.status.localeCompare(b.status);
    if (sortBy === 'ctcHigh') return (b.ctc || 0) - (a.ctc || 0);
    if (sortBy === 'deadline') return new Date(a.deadline) - new Date(b.deadline);
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sorted.length / itemsPerPage);
  const paginatedData = sorted.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  // Reset page when filters change
  const handleFilterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
    setSelectedIds([]); // Clear selection on filter change
  };

  // Bulk selection handlers
  const handleSelectAll = () => {
    setSelectedIds(paginatedData.map(app => app.id));
  };

  const handleDeselectAll = () => {
    setSelectedIds([]);
  };

  const handleToggleSelect = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = () => {
    toast.success(`Deleted ${selectedIds.length} applications`);
    setSelectedIds([]);
    // Implement actual delete logic here
  };

  const handleBulkExport = () => {
    toast.success(`Exported ${selectedIds.length} applications`);
    // Implement actual export logic here
  };

  const counts = {
    all: applications.length,
    applied: applications.filter(a => a.status === 'applied').length,
    shortlisted: applications.filter(a => a.status === 'shortlisted').length,
    interview: applications.filter(a => a.status === 'interview_scheduled').length,
    selected: applications.filter(a => a.status === 'selected').length,
    rejected: applications.filter(a => a.status === 'rejected').length
  };

  if (sorted.length === 0) {
    return <EmptyState title="No Applications Found" />;
  }

  // Auto-switch to card view on mobile for better UX, list view on desktop
  const effectiveViewMode = isMobile ? 'grid' : 'list';

  return (
    <Box>
      <Tabs value={statusFilter} onChange={(e, v) => handleFilterChange(setStatusFilter)(v)}>
        <Tab label={`All (${counts.all})`} value="all" />
        <Tab label={`Applied (${counts.applied})`} value="applied" />
        <Tab label={`Shortlisted (${counts.shortlisted})`} value="shortlisted" />
        <Tab label={`Interview (${counts.interview})`} value="interview_scheduled" />
        <Tab label={`Selected (${counts.selected})`} value="selected" />
        <Tab label={`Rejected (${counts.rejected})`} value="rejected" />
      </Tabs>

      <Box sx={{ display: 'flex', gap: 2, my: 3, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          placeholder="Search company or position..."
          value={searchQuery}
          onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
          size="small"
          sx={{ flexGrow: 1, minWidth: 200 }}
        />

        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Date Range</InputLabel>
          <Select value={dateFilter} onChange={(e) => handleFilterChange(setDateFilter)(e.target.value)} label="Date Range">
            <MenuItem value="all">All Time</MenuItem>
            <MenuItem value="lastWeek">Last 7 Days</MenuItem>
            <MenuItem value="lastMonth">Last 30 Days</MenuItem>
            <MenuItem value="last3Months">Last 3 Months</MenuItem>
          </Select>
        </FormControl>

        <AdvancedApplicationsSortPopover
          currentSort={sortBy}
          onSortChange={(sort) => { setSortBy(sort); setPage(1); }}
        />

        {/* View toggle removed for simplicity - auto-detects mobile */}
      </Box>

      {/* Results count */}
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Showing {paginatedData.length} of {sorted.length} application{sorted.length !== 1 ? 's' : ''}
      </Typography>

      {/* Empty filtered results */}
      {sorted.length === 0 && !isLoading && (
        <EmptyState
          title="No Applications Found"
          message="Try adjusting your filters or search criteria"
          action={
            <Button 
              variant="outlined" 
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setDateFilter('all');
                setPage(1);
              }}
            >
              Clear Filters
            </Button>
          }
        />
      )}

      {/* Bulk Action Bar */}
      {!isMobile && (
        <BulkActionBar
          selectedCount={selectedIds.length}
          totalCount={paginatedData.length}
          onSelectAll={handleSelectAll}
          onDeselectAll={handleDeselectAll}
          onDelete={handleBulkDelete}
          onExport={handleBulkExport}
          itemType="applications"
        />
      )}

      {/* List View */}
      {effectiveViewMode === 'list' && (
        <Stack spacing={density === 'compact' ? 1 : 2}>
          {paginatedData.map(app => (
            <Paper 
              key={app.id} 
              sx={{ 
                p: density === 'compact' ? 1.5 : density === 'comfortable' ? 2.5 : 2, 
                display: 'flex', 
                alignItems: 'center', 
                gap: 2,
                transition: animationsEnabled ? 'all 0.2s ease' : 'none',
                cursor: 'pointer',
                '&:hover': { 
                  boxShadow: 3,
                  bgcolor: 'action.hover',
                  transform: animationsEnabled ? 'translateY(-2px)' : 'none'
                },
                '&:nth-of-type(even)': {
                  bgcolor: 'action.selected'
                }
              }}
            >
              {!isMobile && (
                <Checkbox
                  checked={selectedIds.includes(app.id)}
                  onChange={() => handleToggleSelect(app.id)}
                  onClick={(e) => e.stopPropagation()}
                  sx={{ p: 0.5 }}
                />
              )}
              
              <Business sx={{ fontSize: 40, color: 'primary.main' }} />
              
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
                  {app.company}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {app.position}
                </Typography>
              </Box>

              <Box sx={{ textAlign: 'center', minWidth: 100 }}>
                <Typography variant="h6" color="primary" sx={{ fontSize: '1rem', fontWeight: 600 }}>
                  ₹{app.package} LPA
                </Typography>
              </Box>

              <Box sx={{ minWidth: 150 }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.7rem' }}>
                  Applied on
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <CalendarToday fontSize="small" color="action" sx={{ fontSize: 16 }} />
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {app.appliedAt ? formatDate(app.appliedAt) : 'N/A'}
                  </Typography>
                </Box>
              </Box>

              <StatusBadge status={app.status} />

              <Button
                variant="outlined"
                size="small"
                endIcon={<ArrowForward />}
                onClick={() => navigate(`/student/applications/${app.id}`)}
                sx={{ minWidth: 120 }}
              >
                View Details
              </Button>
            </Paper>
          ))}
        </Stack>
      )}

      {/* Grid View (Auto-enabled on mobile) */}
      {effectiveViewMode === 'grid' && (
        <Grid container spacing={3}>
          {paginatedData.map(app => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={app.id}>
              <ApplicationCard application={app} />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination 
            count={totalPages}
            page={page}
            onChange={(e, value) => setPage(value)}
            color="primary"
            size={isMobile ? 'small' : 'medium'}
            showFirstButton
            showLastButton
          />
        </Box>
      )}
    </Box>
  );
};

export default ApplicationsList;
