import { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Pagination,
  Paper,
  Chip,
  Button,
  Tooltip
} from '@mui/material';
import { ViewList, CheckCircle, ExpandMore, ExpandLess, FilterList } from '@mui/icons-material';
import DriveCard from './DriveCard';
import DriveDetailsPanel from './DriveDetailsPanel';
import AdvancedSortPopover from './AdvancedSortPopover';
import { Loading } from '../common/Loading';
import EmptyState from '../common/EmptyState';

const DriveList = ({ drives, appliedDrives, applications = [], isLoading, filters, onFilterChange, initialExpandedDriveId, searchTerm, showFilters = true, onToggleFilters }) => {
  const [page, setPage] = useState(1);
  const [expandedDriveId, setExpandedDriveId] = useState(null);
  const [autoExpandedIds, setAutoExpandedIds] = useState([]);
  const itemsPerPage = 9;

  // Auto-expand drives matching search term
  useEffect(() => {
    if (searchTerm && searchTerm.length > 0 && drives && drives.length > 0) {
      const term = searchTerm.toLowerCase();
      const matchingDrives = drives.filter(drive => {
        const locationStr = typeof drive.location === 'string' 
          ? drive.location 
          : drive.location?.city || drive.location?.state || '';
        return (
          drive.company?.toLowerCase().includes(term) ||
          drive.role?.toLowerCase().includes(term) ||
          locationStr.toLowerCase().includes(term)
        );
      });
      
      if (matchingDrives.length > 0) {
        // Auto-expand first matching drive
        setExpandedDriveId(matchingDrives[0].id);
        setAutoExpandedIds(matchingDrives.map(d => d.id));
        
        // Scroll to first match
        setTimeout(() => {
          const element = document.getElementById(`drive-${matchingDrives[0].id}`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 500);
      }
    }
  }, [searchTerm, drives]);

  // Handle initial expanded drive from URL parameter
  useEffect(() => {
    if (initialExpandedDriveId && drives && drives.length > 0) {
      const driveExists = drives.find(d => d.id === initialExpandedDriveId);
      if (driveExists) {
        setExpandedDriveId(initialExpandedDriveId);
        
        // Auto-scroll to expanded card after a short delay
        setTimeout(() => {
          const element = document.getElementById(`drive-${initialExpandedDriveId}`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 300);
      }
    }
  }, [initialExpandedDriveId, drives]);

  // Handle drive expansion - only one at a time
  const handleToggleDrive = (driveId) => {
    if (expandedDriveId === driveId) {
      setExpandedDriveId(null); // Collapse if already expanded
    } else {
      setExpandedDriveId(driveId); // Expand and auto-collapse others
      
      // Auto-scroll to expanded card after a short delay (for animation)
      setTimeout(() => {
        const element = document.getElementById(`drive-${driveId}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 100);
    }
  };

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

  // Pagination (drives are already sorted by parent component)
  const totalPages = Math.ceil(drives.length / itemsPerPage);
  const startIndex = (page - 1) * itemsPerPage;
  const paginatedDrives = drives.slice(startIndex, startIndex + itemsPerPage);

  return (
    <Box>
            {/* Controls - Optimized for Task #4 */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        mb: 3,
        flexWrap: 'wrap',
        gap: 2
      }}>
        <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.secondary' }}>
          Showing {startIndex + 1} - {Math.min(startIndex + itemsPerPage, drives.length)} of {drives.length} drives
        </Typography>

        <Box 
          sx={{ 
            display: 'flex', 
            gap: 1.5, 
            alignItems: 'center',
            // Enforces that buttons, select popovers, and view toggles share the exact same height metric
            '& > *': { height: '36px' } 
          }}
        >
          {onToggleFilters && (
            <Button
              variant={showFilters ? 'contained' : 'outlined'}
              size="small"
              startIcon={<FilterList />}
              onClick={onToggleFilters}
              sx={{ 
                textTransform: 'none', 
                fontWeight: 600,
                borderRadius: 2,
                px: 2
              }}
            >
              Filters
            </Button>
          )}

          {/* Advanced Sort Button - Ordered right alongside filter toggle */}
          {filters && onFilterChange && (
            <AdvancedSortPopover
              currentSort={filters.sortBy || 'deadline'}
              onSortChange={(sortValue) => onFilterChange({ ...filters, sortBy: sortValue })}
            />
          )}

          {/* Neatly aligned list/card layout view block wrapper */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              px: 1,
              bgcolor: 'background.paper',
            }}
          >
            <Tooltip title="List View">
              <ViewList fontSize="small" color="primary" />
            </Tooltip>
          </Box>
        </Box>
      </Box>

      {/* Drive Cards Grid */}
      <Grid container spacing={2}>
        {paginatedDrives.map(drive => (
          <Grid 
            key={drive.id} 
            size={{ xs: 12 }}
            id={`drive-${drive.id}`}
          >
            <DriveCard 
              drive={drive} 
              appliedDrives={appliedDrives}
              applications={applications}
              viewMode="list"
              isExpanded={expandedDriveId === drive.id}
              onToggle={handleToggleDrive}
            />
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
