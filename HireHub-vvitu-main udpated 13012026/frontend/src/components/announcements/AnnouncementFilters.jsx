import { useState } from 'react';
import {
  Paper,
  TextField,
  MenuItem,
  Grid,
  Box,
  Button,
  Typography,
  Collapse,
  IconButton
} from '@mui/material';
import { FilterList, ExpandMore, ExpandLess, Clear } from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

const AnnouncementFilters = ({ filters, onFilterChange }) => {
  const [expanded, setExpanded] = useState(false);

  const handleChange = (field, value) => {
    onFilterChange({ ...filters, [field]: value });
  };

  const handleClear = () => {
    onFilterChange({
      search: '',
      priority: 'All',
      type: 'All',
      status: 'All',
      author: 'All',
      timeRange: 'All',
      dateFrom: null,
      dateTo: null
    });
  };

  const hasActiveFilters = filters.search || filters.priority !== 'All' || filters.type !== 'All' || 
    filters.status !== 'All' || filters.author !== 'All' || filters.timeRange !== 'All' || 
    filters.dateFrom || filters.dateTo;

  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FilterList color="primary" />
          <Typography variant="h6">Filters</Typography>
          {hasActiveFilters && (
            <Typography variant="caption" color="primary">
              (Active)
            </Typography>
          )}
        </Box>
        <Box>
          {hasActiveFilters && (
            <Button
              size="small"
              startIcon={<Clear />}
              onClick={handleClear}
              sx={{ mr: 1 }}
            >
              Clear All
            </Button>
          )}
          <IconButton onClick={() => setExpanded(!expanded)}>
            {expanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>
      </Box>

      <Collapse in={expanded}>
        <Grid container columns={12} columnSpacing={2} rowSpacing={2} sx={{ mt: 1 }}>
          {/* Search */}
          <Grid columns={12} sx={{ gridColumn: 'span 12' }}>
            <TextField
              fullWidth
              size="small"
              label="Search Announcements"
              placeholder="Search by title, content, or keywords"
              value={filters.search}
              onChange={(e) => handleChange('search', e.target.value)}
            />
          </Grid>

          {/* Priority */}
          <Grid columns={12} sx={{ gridColumn: 'span 4' }}>
            <TextField
              fullWidth
              select
              size="small"
              label="Priority"
              value={filters.priority || 'All'}
              onChange={(e) => handleChange('priority', e.target.value)}
            >
              <MenuItem value="All">All Priorities</MenuItem>
              <MenuItem value="High">🔴 High</MenuItem>
              <MenuItem value="Medium">🟡 Medium</MenuItem>
              <MenuItem value="Low">🔵 Low</MenuItem>
            </TextField>
          </Grid>

          {/* Type */}
          <Grid columns={12} sx={{ gridColumn: 'span 4' }}>
            <TextField
              fullWidth
              select
              size="small"
              label="Type"
              value={filters.type || 'All'}
              onChange={(e) => handleChange('type', e.target.value)}
            >
              <MenuItem value="All">All Types</MenuItem>
              <MenuItem value="Interview">📅 Interview/Assessment</MenuItem>
              <MenuItem value="Deadline">⏰ Deadlines</MenuItem>
              <MenuItem value="Result">✅ Results/Selections</MenuItem>
              <MenuItem value="Announcement">📢 General Announcement</MenuItem>
              <MenuItem value="Resource">📚 Preparation Resources</MenuItem>
              <MenuItem value="Urgent">⚠️ Urgent/Critical</MenuItem>
            </TextField>
          </Grid>

          {/* Status */}
          <Grid columns={12} sx={{ gridColumn: 'span 4' }}>
            <TextField
              fullWidth
              select
              size="small"
              label="Read Status"
              value={filters.status || 'All'}
              onChange={(e) => handleChange('status', e.target.value)}
            >
              <MenuItem value="All">All Updates</MenuItem>
              <MenuItem value="Unread">Unread Only</MenuItem>
              <MenuItem value="Read">Read</MenuItem>
              <MenuItem value="Bookmarked">⭐ Bookmarked</MenuItem>
            </TextField>
          </Grid>

          {/* Author */}
          <Grid columns={12} sx={{ gridColumn: 'span 6' }}>
            <TextField
              fullWidth
              select
              size="small"
              label="Posted By"
              value={filters.author || 'All'}
              onChange={(e) => handleChange('author', e.target.value)}
            >
              <MenuItem value="All">All Authors</MenuItem>
              <MenuItem value="Placement Officer">Placement Officer</MenuItem>
              <MenuItem value="HOD">Department HOD</MenuItem>
              <MenuItem value="Coordinator">Coordinator</MenuItem>
              <MenuItem value="Company">Company Representative</MenuItem>
            </TextField>
          </Grid>

          {/* Time Range */}
          <Grid columns={12} sx={{ gridColumn: 'span 6' }}>
            <TextField
              fullWidth
              select
              size="small"
              label="Time Range"
              value={filters.timeRange || 'All'}
              onChange={(e) => handleChange('timeRange', e.target.value)}
            >
              <MenuItem value="All">All Time</MenuItem>
              <MenuItem value="Today">Today</MenuItem>
              <MenuItem value="ThisWeek">This Week</MenuItem>
              <MenuItem value="ThisMonth">This Month</MenuItem>
              <MenuItem value="Custom">Custom Range</MenuItem>
            </TextField>
          </Grid>

          {/* Date Range - Only show if Custom is selected */}
          {filters.timeRange === 'Custom' && (
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <Grid columns={12} sx={{ gridColumn: 'span 6' }}>
                <DatePicker
                  label="From Date"
                  value={filters.dateFrom}
                  onChange={(date) => handleChange('dateFrom', date)}
                  slotProps={{
                    textField: {
                      size: 'small',
                      fullWidth: true
                    }
                  }}
                />
              </Grid>

              <Grid columns={12} sx={{ gridColumn: 'span 6' }}>
                <DatePicker
                  label="To Date"
                  value={filters.dateTo}
                  onChange={(date) => handleChange('dateTo', date)}
                  slotProps={{
                    textField: {
                      size: 'small',
                      fullWidth: true
                    }
                  }}
                />
              </Grid>
            </LocalizationProvider>
          )}
        </Grid>
      </Collapse>
    </Paper>
  );
};

export default AnnouncementFilters;
