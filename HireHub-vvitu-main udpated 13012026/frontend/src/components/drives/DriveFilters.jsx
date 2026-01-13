import { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  FormControlLabel,
  Checkbox,
  Button,
  Typography,
  Chip,
  Stack,
  Grid
} from '@mui/material';
import { FilterList, Clear } from '@mui/icons-material';

const DriveFilters = ({ filters, onFilterChange, onClearFilters }) => {

  const branches = ['All', 'CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'];
  const locations = ['All', 'Hyderabad', 'Bangalore', 'Chennai', 'Pune', 'Mumbai', 'Delhi', 'Remote'];

  const handleChange = (field, value) => {
    onFilterChange({ ...filters, [field]: value });
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.search) count++;
    if (filters.branch !== 'All') count++;
    if (filters.location !== 'All') count++;
    if (filters.minCtc > 0) count++;
    if (filters.maxCtc < 50) count++;
    if (filters.showOnlyEligible) count++;
    if (filters.showExpired) count++; // Expired drives hidden by default
    if (filters.applicationStatus && filters.applicationStatus !== 'all') count++;
    if (filters.sortBy && filters.sortBy !== 'deadline') count++;
    if (filters.datePosted && filters.datePosted !== 'all') count++;
    return count;
  };

  const activeFilters = getActiveFilterCount();

  return (
    <Paper sx={{ p: 2.5, mb: 2.5, borderRadius: 2 }} elevation={3}>
      {/* Filter Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <FilterList color="primary" sx={{ fontSize: 24 }} />
          <Typography variant="h6" fontWeight={600}>Filters</Typography>
          {activeFilters > 0 && (
            <Chip 
              label={`${activeFilters} active`} 
              size="small" 
              color="primary"
              sx={{ fontWeight: 500 }}
            />
          )}
        </Box>
        {activeFilters > 0 && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<Clear />}
            onClick={onClearFilters}
            sx={{ borderRadius: 1.5 }}
          >
            Clear All
          </Button>
        )}
      </Box>

      {/* Compact Filter Grid */}
      <Grid container spacing={2} alignItems="center">
        {/* Search Bar - Full Width on First Row */}
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Search Company or Role"
            placeholder="Search companies, roles, locations..."
            value={filters.search}
            onChange={(e) => handleChange('search', e.target.value)}
            size="medium"
            sx={{ 
              '& .MuiOutlinedInput-root': { 
                borderRadius: 2,
                bgcolor: 'background.default'
              }
            }}
          />
        </Grid>

        {/* Application Status */}
        <Grid item xs={12} sm={6} md={6} lg={3}>
          <FormControl fullWidth size="medium">
            <InputLabel>Application Status</InputLabel>
            <Select
              value={filters.applicationStatus || 'all'}
              label="Application Status"
              onChange={(e) => handleChange('applicationStatus', e.target.value)}
              sx={{ borderRadius: 2, bgcolor: 'background.default' }}
            >
              <MenuItem value="all">All Drives</MenuItem>
              <MenuItem value="applied">Applied</MenuItem>
              <MenuItem value="notApplied">Not Applied</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {/* Posted Date */}
        <Grid item xs={12} sm={6} md={6} lg={3}>
          <FormControl fullWidth size="medium">
            <InputLabel>Posted Date</InputLabel>
            <Select
              value={filters.datePosted || 'all'}
              label="Posted Date"
              onChange={(e) => handleChange('datePosted', e.target.value)}
              sx={{ borderRadius: 2, bgcolor: 'background.default' }}
            >
              <MenuItem value="all">Any Time</MenuItem>
              <MenuItem value="today">Today</MenuItem>
              <MenuItem value="lastWeek">Last 7 Days</MenuItem>
              <MenuItem value="lastMonth">Last 30 Days</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {/* Branch */}
        <Grid item xs={12} sm={6} md={6} lg={3}>
          <FormControl fullWidth size="medium">
            <InputLabel>Branch</InputLabel>
            <Select
              value={filters.branch}
              label="Branch"
              onChange={(e) => handleChange('branch', e.target.value)}
              sx={{ borderRadius: 2, bgcolor: 'background.default' }}
            >
              {branches.map(branch => (
                <MenuItem key={branch} value={branch}>{branch}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Location */}
        <Grid item xs={12} sm={6} md={6} lg={3}>
          <FormControl fullWidth size="medium">
            <InputLabel>Location</InputLabel>
            <Select
              value={filters.location}
              label="Location"
              onChange={(e) => handleChange('location', e.target.value)}
              sx={{ borderRadius: 2, bgcolor: 'background.default' }}
            >
              {locations.map(location => (
                <MenuItem key={location} value={location}>{location}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* CTC Range with Slider */}
        <Grid item xs={12} md={8}>
          <Box sx={{ px: 1 }}>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 600, color: 'text.secondary' }}>
              CTC Range: ₹{filters.minCtc}L - {filters.maxCtc < 50 ? `₹${filters.maxCtc}L` : '₹50L+'}
            </Typography>
            <Slider
              value={[filters.minCtc, filters.maxCtc]}
              onChange={(e, newValue) => {
                handleChange('minCtc', newValue[0]);
                handleChange('maxCtc', newValue[1]);
              }}
              valueLabelDisplay="auto"
              min={0}
              max={50}
              step={1}
              marks={[
                { value: 0, label: '₹0L' },
                { value: 10, label: '₹10L' },
                { value: 20, label: '₹20L' },
                { value: 30, label: '₹30L' },
                { value: 50, label: '₹50L+' }
              ]}
            />
          </Box>
        </Grid>

        {/* Filter Checkboxes */}
        <Grid item xs={12} md={4}>
          <Stack direction="row" spacing={2} justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={filters.showOnlyEligible}
                  onChange={(e) => handleChange('showOnlyEligible', e.target.checked)}
                />
              }
              label={<Typography variant="body2" fontWeight={500}>Only Eligible</Typography>}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={filters.showExpired}
                  onChange={(e) => handleChange('showExpired', e.target.checked)}
                />
              }
              label={<Typography variant="body2" fontWeight={500}>Include Expired</Typography>}
            />
          </Stack>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default DriveFilters;
