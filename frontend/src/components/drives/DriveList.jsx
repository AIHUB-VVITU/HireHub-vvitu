import { useState, useEffect } from 'react';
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
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Tooltip
} from '@mui/material';
import { ViewModule, ViewList, TableChart, CheckCircle, School, TrendingUp, ExpandMore, ExpandLess, FilterList } from '@mui/icons-material';
import DriveCard from './DriveCard';
import DriveDetailsPanel from './DriveDetailsPanel';
import AdvancedSortPopover from './AdvancedSortPopover';
import { Loading } from '../common/Loading';
import EmptyState from '../common/EmptyState';

const DriveList = ({ drives, appliedDrives, applications = [], isLoading, filters, onFilterChange, initialExpandedDriveId, searchTerm, showFilters = true, onToggleFilters }) => {
  const [viewMode, setViewMode] = useState('list');
  const [page, setPage] = useState(1);
  const [expandedDriveId, setExpandedDriveId] = useState(null);
  const [autoExpandedIds, setAutoExpandedIds] = useState([]);
  const itemsPerPage = viewMode === 'table' ? 15 : 9;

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
          Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, drives.length)} of {drives.length} drives
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {onToggleFilters && (
            <Button
              variant={showFilters ? 'contained' : 'outlined'}
              size="small"
              startIcon={<FilterList />}
              onClick={onToggleFilters}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Filters
            </Button>
          )}

          {/* Advanced Sort - Synced with Filters */}
          {filters && onFilterChange && (
            <AdvancedSortPopover
              currentSort={filters.sortBy || 'deadline'}
              onSortChange={(sortValue) => onFilterChange({ ...filters, sortBy: sortValue })}
            />
          )}

          {/* View Mode Toggle - Simplified to List and Table only */}
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(e, newMode) => newMode && setViewMode(newMode)}
            size="small"
          >
            <ToggleButton value="list">
              <Tooltip title="Card View">
                <ViewList />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value="table">
              <Tooltip title="Table View">
                <TableChart />
              </Tooltip>
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Box>

      {/* Table View */}
      {viewMode === 'table' ? (
        <TableContainer component={Paper} sx={{ maxHeight: 600 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Company</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Role</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>CTC</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Eligibility</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Competition</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Deadline</TableCell>
                <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Status</TableCell>
                <TableCell align="right" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600, py: 1 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedDrives.map((drive) => {
                const isApplied = appliedDrives?.includes(drive.id);
                const deadline = new Date(drive.deadline);
                const daysLeft = Math.ceil((deadline - new Date()) / (1000 * 60 * 60 * 24));
                let deadlineColor = 'success.main';
                if (daysLeft < 3) deadlineColor = 'error.main';
                else if (daysLeft < 7) deadlineColor = 'warning.main';

                return (
                  <>
                    <TableRow 
                      key={drive.id} 
                      hover
                      sx={{ 
                        bgcolor: isApplied ? 'success.lighter' : drive.isExpired ? 'action.hover' : 'inherit',
                        opacity: drive.isExpired ? 0.6 : 1,
                        '& td': { py: 1.5 },
                        cursor: 'pointer',
                        borderLeft: expandedDriveId === drive.id ? 3 : 0,
                        borderLeftColor: 'primary.main',
                        '&:hover': { 
                          bgcolor: 'action.hover',
                          boxShadow: 1
                        },
                        '&:nth-of-type(even)': {
                          bgcolor: drive.isExpired ? 'action.hover' : isApplied ? 'success.lighter' : 'action.selected'
                        }
                      }}
                      onClick={() => handleToggleDrive(drive.id)}
                    >
                    {/* Company */}
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {drive.company}
                        </Typography>
                        {isApplied && (
                          <Chip label="Applied" size="small" color="success" icon={<CheckCircle />} />
                        )}
                      </Box>
                    </TableCell>

                    {/* Role */}
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {drive.role}
                      </Typography>
                    </TableCell>

                    {/* CTC */}
                    <TableCell>
                      <Typography variant="body2" color="primary" sx={{ fontWeight: 600 }}>
                        ₹{drive.ctc}L
                      </Typography>
                    </TableCell>

                    {/* Eligibility - Simplified Display */}
                    <TableCell>
                      {drive.eligibilityCriteria ? (
                        <Chip 
                          label="View Criteria" 
                          size="small" 
                          variant="outlined"
                          color="info"
                          sx={{ fontSize: '0.7rem' }}
                        />
                      ) : (
                        <Typography variant="caption" color="text.secondary">
                          All Eligible
                        </Typography>
                      )}
                    </TableCell>

                    {/* Competition Metrics */}
                    <TableCell>
                      {drive.transparencyMetrics && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.3 }}>
                          <Typography variant="caption" color="text.secondary">
                            👥 {drive.transparencyMetrics.eligibleCount}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            📤 {drive.transparencyMetrics.appliedCount}
                          </Typography>
                          {(() => {
                            const { eligibleCount, appliedCount } = drive.transparencyMetrics;
                            if (eligibleCount === 0) return null;
                            const percentage = (appliedCount / eligibleCount) * 100;
                            let level, color;
                            if (percentage < 10) { level = 'LOW'; color = 'success.main'; }
                            else if (percentage < 30) { level = 'MED'; color = 'warning.main'; }
                            else { level = 'HIGH'; color = 'error.main'; }
                            return (
                              <Typography variant="caption" sx={{ color, fontWeight: 600 }}>
                                {level}
                              </Typography>
                            );
                          })()}
                        </Box>
                      )}
                    </TableCell>

                    {/* Deadline */}
                    <TableCell>
                      <Typography variant="caption" sx={{ color: deadlineColor, fontWeight: 600 }}>
                        {drive.isExpired ? 'Expired' : `${daysLeft} days`}
                      </Typography>
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      {isApplied ? (
                        <Chip label="Applied" size="small" color="success" />
                      ) : drive.isExpired ? (
                        <Chip label="Completed" size="small" color="default" />
                      ) : (
                        <Chip label="Ongoing" size="small" color="primary" />
                      )}
                    </TableCell>

                    {/* Actions */}
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                        <Button 
                          size="small" 
                          variant="outlined"
                          onClick={() => handleToggleDrive(drive.id)}
                          endIcon={expandedDriveId === drive.id ? <ExpandLess /> : <ExpandMore />}
                        >
                          {expandedDriveId === drive.id ? 'Hide' : 'View'}
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                  {/* Expandable Details Row */}
                  {expandedDriveId === drive.id && (
                    <TableRow>
                      <TableCell colSpan={8} sx={{ p: 0, borderBottom: 'none' }}>
                        <DriveDetailsPanel drive={drive} isExpanded={true} />
                      </TableCell>
                    </TableRow>
                  )}
                  </>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        /* Drive Cards Grid */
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
                viewMode={viewMode}
                isExpanded={viewMode !== 'grid' && expandedDriveId === drive.id}
                onToggle={viewMode !== 'grid' ? handleToggleDrive : null}
              />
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
            size="large"
          />
        </Box>
      )}
    </Box>
  );
};

export default DriveList;
