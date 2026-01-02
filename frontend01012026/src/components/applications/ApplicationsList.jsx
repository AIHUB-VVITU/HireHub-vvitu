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
  Button
} from '@mui/material';
import {
  ViewList,
  ViewModule,
  Business,
  CalendarToday,
  ArrowForward
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import ApplicationCard from './ApplicationCard';
import { Loading } from '../common/Loading';
import EmptyState from '../common/EmptyState';
import { StatusBadge } from '../common/StatusBadge';
import { formatDate } from '../../utils/dateFormatter';

const ApplicationsList = ({ applications, isLoading }) => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('all'); // all, lastWeek, lastMonth, last3Months
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'grid'

  if (isLoading) return <Loading />;

  let filtered = applications || [];

  if (statusFilter !== 'all') {
    filtered = filtered.filter(app => app.status === statusFilter);
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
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

  return (
    <Box>
      <Tabs value={statusFilter} onChange={(e, v) => setStatusFilter(v)}>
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
          onChange={(e) => setSearchQuery(e.target.value)}
          size="small"
          sx={{ flexGrow: 1, minWidth: 200 }}
        />

        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Date Range</InputLabel>
          <Select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} label="Date Range">
            <MenuItem value="all">All Time</MenuItem>
            <MenuItem value="lastWeek">Last 7 Days</MenuItem>
            <MenuItem value="lastMonth">Last 30 Days</MenuItem>
            <MenuItem value="last3Months">Last 3 Months</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Sort By</InputLabel>
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} label="Sort By">
            <MenuItem value="recent">Recently Applied</MenuItem>
            <MenuItem value="deadline">Deadline (Urgent)</MenuItem>
            <MenuItem value="ctcHigh">CTC (High to Low)</MenuItem>
            <MenuItem value="oldest">Oldest First</MenuItem>
            <MenuItem value="company">Company Name</MenuItem>
            <MenuItem value="status">Status</MenuItem>
          </Select>
        </FormControl>

        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={(e, newMode) => newMode && setViewMode(newMode)}
          size="small"
        >
          <ToggleButton value="list" aria-label="list view">
            <ViewList />
          </ToggleButton>
          <ToggleButton value="grid" aria-label="grid view">
            <ViewModule />
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* List View */}
      {viewMode === 'list' && (
        <Stack spacing={2}>
          {sorted.map(app => (
            <Paper 
              key={app.id} 
              sx={{ 
                p: 2, 
                display: 'flex', 
                alignItems: 'center', 
                gap: 2,
                '&:hover': { 
                  boxShadow: 2,
                  bgcolor: 'action.hover'
                }
              }}
            >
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
                onClick={() => navigate(`/applications/${app.id}`)}
                sx={{ minWidth: 120 }}
              >
                View Details
              </Button>
            </Paper>
          ))}
        </Stack>
      )}

      {/* Grid View */}
      {viewMode === 'grid' && (
        <Grid container spacing={3}>
          {sorted.map(app => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={app.id}>
              <ApplicationCard application={app} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default ApplicationsList;
