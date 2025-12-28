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
  TextField
} from '@mui/material';
import ApplicationCard from './ApplicationCard';
import { Loading } from '../common/Loading';
import EmptyState from '../common/EmptyState';

const ApplicationsList = ({ applications, isLoading }) => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('all'); // all, lastWeek, lastMonth, last3Months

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

      <Box sx={{ display: 'flex', gap: 2, my: 3, flexWrap: 'wrap' }}>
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
      </Box>

      <Grid container columns={12} spacing={3}>
        {sorted.map(app => (
          <Grid key={app.id} columns={12} sx={{ gridColumn: 'span 4' }}>
            <ApplicationCard application={app} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ApplicationsList;
