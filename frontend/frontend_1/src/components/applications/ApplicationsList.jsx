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

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'recent') return new Date(b.appliedDate) - new Date(a.appliedDate);
    if (sortBy === 'oldest') return new Date(a.appliedDate) - new Date(b.appliedDate);
    if (sortBy === 'company') return a.company.localeCompare(b.company);
    if (sortBy === 'status') return a.status.localeCompare(b.status);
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

      <Box sx={{ display: 'flex', gap: 2, my: 3 }}>
        <TextField
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          size="small"
        />

        <FormControl size="small">
          <InputLabel>Sort</InputLabel>
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <MenuItem value="recent">Recent</MenuItem>
            <MenuItem value="oldest">Oldest</MenuItem>
            <MenuItem value="company">Company</MenuItem>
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
