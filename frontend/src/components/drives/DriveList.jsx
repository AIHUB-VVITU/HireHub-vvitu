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
import { ViewModule, ViewList, TableChart, CheckCircle, School, TrendingUp } from '@mui/icons-material';
import DriveCard from './DriveCard';
import { Loading } from '../common/Loading';
import EmptyState from '../common/EmptyState';

const DriveList = ({ drives, appliedDrives, isLoading, filters, onFilterChange }) => {
  const [viewMode, setViewMode] = useState('list');
  const [page, setPage] = useState(1);
  const itemsPerPage = viewMode === 'table' ? 15 : 9;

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
          {/* Sort By - Synced with Filters */}
          {filters && onFilterChange && (
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>Sort By</InputLabel>
              <Select
                value={filters.sortBy || 'deadline'}
                label="Sort By"
                onChange={(e) => onFilterChange({ ...filters, sortBy: e.target.value })}
              >
                <MenuItem value="deadline">Deadline (Urgent First)</MenuItem>
                <MenuItem value="ctcHigh">CTC (High to Low)</MenuItem>
                <MenuItem value="ctcLow">CTC (Low to High)</MenuItem>
                <MenuItem value="recent">Recently Posted</MenuItem>
              </Select>
            </FormControl>
          )}

          {/* View Mode Toggle */}
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(e, newMode) => newMode && setViewMode(newMode)}
            size="small"
          >
            <ToggleButton value="grid">
              <Tooltip title="Grid View">
                <ViewModule />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value="list">
              <Tooltip title="List View">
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
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Company</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Role</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>CTC</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Eligibility</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Competition</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Deadline</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600 }}>Status</TableCell>
                <TableCell align="right" sx={{ color: 'white', fontWeight: 600 }}>Actions</TableCell>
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
                  <TableRow 
                    key={drive.id} 
                    hover
                    sx={{ 
                      bgcolor: isApplied ? 'success.lighter' : drive.isExpired ? 'action.hover' : 'inherit',
                      opacity: drive.isExpired ? 0.6 : 1
                    }}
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

                    {/* Eligibility Criteria */}
                    <TableCell>
                      {drive.eligibilityCriteria && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.3 }}>
                          {drive.eligibilityCriteria.branches && (
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                              <School fontSize="inherit" /> {drive.eligibilityCriteria.branches.join(', ')}
                            </Typography>
                          )}
                          {drive.eligibilityCriteria.minCGPA && (
                            <Typography variant="caption" color="text.secondary">
                              CGPA ≥ {drive.eligibilityCriteria.minCGPA}
                            </Typography>
                          )}
                          {drive.eligibilityCriteria.maxBacklogs !== undefined && (
                            <Typography variant="caption" color="text.secondary">
                              Max {drive.eligibilityCriteria.maxBacklogs} BL
                            </Typography>
                          )}
                        </Box>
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
                        <Chip label="Expired" size="small" color="error" />
                      ) : (
                        <Chip label="Active" size="small" color="primary" />
                      )}
                    </TableCell>

                    {/* Actions */}
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                        <Button 
                          size="small" 
                          variant="outlined"
                          onClick={() => window.location.href = `/drives/${drive.id}`}
                        >
                          View
                        </Button>
                        {!drive.isExpired && !isApplied && (
                          <Button 
                            size="small" 
                            variant="contained"
                            onClick={() => window.location.href = `/drives/${drive.id}`}
                          >
                            Apply
                          </Button>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        /* Drive Cards Grid */
        <Grid container spacing={3}>
          {paginatedDrives.map(drive => (
            <Grid 
              key={drive.id} 
              size={{ xs: 12, sm: viewMode === 'grid' ? 6 : 12, md: viewMode === 'grid' ? 4 : 12 }}
            >
              <DriveCard drive={drive} appliedDrives={appliedDrives} viewMode={viewMode} />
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
