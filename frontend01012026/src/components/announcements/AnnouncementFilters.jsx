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
      dateFrom: null,
      dateTo: null
    });
  };

  const hasActiveFilters = filters.search || filters.priority !== 'All' || filters.dateFrom || filters.dateTo;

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
        <Grid container columns={12} columnSpacing={2} sx={{ mt: 1 }}>
          {/* Search */}
          <Grid columns={12} sx={{ gridColumn: 'span 6' }}>
            <TextField
              fullWidth
              size="small"
              label="Search Announcements"
              placeholder="Search by title or content"
              value={filters.search}
              onChange={(e) => handleChange('search', e.target.value)}
            />
          </Grid>

          {/* Priority */}
          <Grid columns={12} sx={{ gridColumn: 'span 6' }}>
            <TextField
              fullWidth
              select
              size="small"
              label="Priority"
              value={filters.priority}
              onChange={(e) => handleChange('priority', e.target.value)}
            >
              <MenuItem value="All">All Priorities</MenuItem>
              <MenuItem value="High">High</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="Low">Low</MenuItem>
            </TextField>
          </Grid>

          {/* Date Range */}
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
        </Grid>
      </Collapse>
    </Paper>
  );
};

export default AnnouncementFilters;
