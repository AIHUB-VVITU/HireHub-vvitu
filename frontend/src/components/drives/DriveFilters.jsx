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
  Collapse,
  IconButton
} from '@mui/material';
import { FilterList, Clear, ExpandMore, ExpandLess } from '@mui/icons-material';

const DriveFilters = ({ filters, onFilterChange, onClearFilters }) => {
  const [expanded, setExpanded] = useState(false);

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
    if (filters.showExpired) count++;
    if (filters.applicationStatus && filters.applicationStatus !== 'all') count++;
    if (filters.sortBy && filters.sortBy !== 'deadline') count++;
    if (filters.datePosted && filters.datePosted !== 'all') count++;
    return count;
  };

  const activeFilters = getActiveFilterCount();

  return (
    <Paper sx={{ p: 1.5, mb: 2 }}>
      {/* Filter Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FilterList color="primary" />
          <Typography variant="h6">Filters</Typography>
          {activeFilters > 0 && (
            <Chip 
              label={`${activeFilters} active`} 
              size="small" 
              color="primary" 
              variant="outlined"
            />
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {activeFilters > 0 && (
            <Button
              size="small"
              startIcon={<Clear />}
              onClick={onClearFilters}
            >
              Clear All
            </Button>
          )}
          <IconButton size="small" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>
      </Box>

      <Collapse in={expanded}>
        <Stack spacing={2}>
          {/* Search */}
          <TextField
            fullWidth
            label="Search Company or Role"
            placeholder="e.g., Google, Software Engineer"
            value={filters.search}
            onChange={(e) => handleChange('search', e.target.value)}
            size="small"
          />

          {/* All Filters in One Row on Desktop */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(5, 1fr)' }, gap: 1.5 }}>
            {/* Application Status Filter */}
            <FormControl fullWidth size="small">
              <InputLabel>Application Status</InputLabel>
              <Select
                value={filters.applicationStatus || 'all'}
                label="Application Status"
                onChange={(e) => handleChange('applicationStatus', e.target.value)}
              >
                <MenuItem value="all">All Drives</MenuItem>
                <MenuItem value="applied">Applied Only</MenuItem>
                <MenuItem value="notApplied">Not Applied</MenuItem>
              </Select>
            </FormControl>

            {/* Sort By */}
            <FormControl fullWidth size="small">
              <InputLabel>Sort By</InputLabel>
              <Select
                value={filters.sortBy || 'deadline'}
                label="Sort By"
                onChange={(e) => handleChange('sortBy', e.target.value)}
              >
                <MenuItem value="deadline">Deadline (Urgent First)</MenuItem>
                <MenuItem value="ctcHigh">CTC (High to Low)</MenuItem>
                <MenuItem value="ctcLow">CTC (Low to High)</MenuItem>
                <MenuItem value="recent">Recently Posted</MenuItem>
              </Select>
            </FormControl>

            {/* Date Posted Filter */}
            <FormControl fullWidth size="small">
              <InputLabel>Posted Date</InputLabel>
              <Select
                value={filters.datePosted || 'all'}
                label="Posted Date"
                onChange={(e) => handleChange('datePosted', e.target.value)}
              >
                <MenuItem value="all">Any Time</MenuItem>
                <MenuItem value="today">Today</MenuItem>
                <MenuItem value="lastWeek">Last 7 Days</MenuItem>
                <MenuItem value="lastMonth">Last 30 Days</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(2, 1fr)' }, gap: 1.5 }}>
            {/* Branch Filter */}
            <FormControl fullWidth size="small">
              <InputLabel>Branch</InputLabel>
              <Select
                value={filters.branch}
                label="Branch"
                onChange={(e) => handleChange('branch', e.target.value)}
              >
                {branches.map(branch => (
                  <MenuItem key={branch} value={branch}>{branch}</MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Location Filter */}
            <FormControl fullWidth size="small">
              <InputLabel>Location</InputLabel>
              <Select
                value={filters.location}
                label="Location"
                onChange={(e) => handleChange('location', e.target.value)}
              >
                {locations.map(location => (
                  <MenuItem key={location} value={location}>{location}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* CTC Range and Checkboxes in One Row */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 2, alignItems: 'center' }}>
            {/* CTC Range Slider */}
            <Box>
              <Typography variant="body2" gutterBottom>
                CTC Range: ₹{filters.minCtc}L - ₹{filters.maxCtc}L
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

          {/* Checkboxes */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={filters.showOnlyEligible}
                  onChange={(e) => handleChange('showOnlyEligible', e.target.checked)}
                  size="small"
                />
              }
              label={<Typography variant="body2">Only Eligible</Typography>}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={filters.showExpired}
                  onChange={(e) => handleChange('showExpired', e.target.checked)}
                  size="small"
                />
              }
              label={<Typography variant="body2">Include Expired</Typography>}
            />
          </Box>
        </Box>
        </Stack>
      </Collapse>
    </Paper>
  );
};

export default DriveFilters;
