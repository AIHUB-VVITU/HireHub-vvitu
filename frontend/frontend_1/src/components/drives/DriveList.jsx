import { useState } from 'react';
import {
  Box,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButtonGroup,
  ToggleButton,
  Typography,
  Pagination
} from '@mui/material';
import { ViewModule, ViewList } from '@mui/icons-material';
import DriveCard from './DriveCard';
import { Loading } from '../common/Loading';
import EmptyState from '../common/EmptyState';

const DriveList = ({ drives, appliedDrives, isLoading }) => {
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('deadline');
  const [page, setPage] = useState(1);
  const itemsPerPage = 9;

  if (isLoading) {
    return <Loading />;
  }

  if (!drives || drives.length === 0) {
    return (
      <EmptyState
        icon="assignment"
        title="No Drives Found"
        message="No placement drives match your filters. Try adjusting your search criteria."
      />
    );
  }

  // Sort drives
  const sortedDrives = [...drives].sort((a, b) => {
    switch (sortBy) {
      case 'deadline':
        return new Date(a.deadline) - new Date(b.deadline);
      case 'ctc-high':
        return b.ctc - a.ctc;
      case 'ctc-low':
        return a.ctc - b.ctc;
      case 'recent':
        return new Date(b.postedDate) - new Date(a.postedDate);
      default:
        return 0;
    }
  });

  // Pagination
  const totalPages = Math.ceil(sortedDrives.length / itemsPerPage);
  const startIndex = (page - 1) * itemsPerPage;
  const paginatedDrives = sortedDrives.slice(startIndex, startIndex + itemsPerPage);

  return (
    <Box>
      {/* Controls */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        mb: 3,
        flexWrap: 'wrap',
        gap: 2
      }}>
        <Typography variant="body1" color="text.secondary">
          Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, sortedDrives.length)} of {sortedDrives.length} drives
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {/* Sort */}
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              label="Sort By"
              onChange={(e) => setSortBy(e.target.value)}
            >
              <MenuItem value="deadline">Deadline (Urgent First)</MenuItem>
              <MenuItem value="ctc-high">CTC (High to Low)</MenuItem>
              <MenuItem value="ctc-low">CTC (Low to High)</MenuItem>
              <MenuItem value="recent">Recently Posted</MenuItem>
            </Select>
          </FormControl>

          {/* View Mode Toggle */}
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(e, newMode) => newMode && setViewMode(newMode)}
            size="small"
          >
            <ToggleButton value="grid">
              <ViewModule />
            </ToggleButton>
            <ToggleButton value="list">
              <ViewList />
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Box>

      {/* Drive Cards Grid */}
      <Grid container columns={12} spacing={3}>
        {paginatedDrives.map(drive => (
          <Grid key={drive.id} columns={12}>
            <Box sx={{ gridColumn: `span ${viewMode === 'grid' ? 4 : 12}` }}>
              <DriveCard drive={drive} appliedDrives={appliedDrives} />
            </Box>
          </Grid>
        ))}
      </Grid>

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(e, value) => setPage(value)}
            color="primary"
            size="large"
          />
        </Box>
      )}
    </Box>
  );
};

export default DriveList;
