import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Paper,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  Alert,
  CircularProgress,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Stack,
  IconButton,
  Tooltip
} from '@mui/material';
import { 
  People, 
  School, 
  CalendarToday, 
  CheckCircle,
  FilterList,
  Sort,
  ArrowUpward,
  ArrowDownward
} from '@mui/icons-material';
import { driveService } from '../../services/driveService';
import { Loading } from '../common/Loading';

const EligibleStudentsList = ({ driveId }) => {
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [filterBranch, setFilterBranch] = useState('all');
  const [filterYear, setFilterYear] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const { data, isLoading, error } = useQuery({
    queryKey: ['eligible-students', driveId],
    queryFn: () => driveService.getEligibleStudents(driveId),
    enabled: !!driveId
  });

  // Get unique values for filters - must be called before any early returns
  const uniqueBranches = useMemo(() => {
    if (!data?.students) return [];
    const branches = [...new Set(data.students.map(s => s.branch).filter(Boolean))];
    return branches.sort();
  }, [data?.students]);

  const uniqueYears = useMemo(() => {
    if (!data?.students) return [];
    const years = [...new Set(data.students.map(s => s.year).filter(Boolean))];
    return years.sort();
  }, [data?.students]);

  // Filter and sort students - must be called before any early returns
  const filteredAndSortedStudents = useMemo(() => {
    if (!data?.students) return [];
    
    let filtered = [...data.students];

    // Apply filters
    if (filterBranch !== 'all') {
      filtered = filtered.filter(s => s.branch === filterBranch);
    }
    if (filterYear !== 'all') {
      filtered = filtered.filter(s => s.year === filterYear);
    }
    if (filterStatus !== 'all') {
      if (filterStatus === 'applied') {
        filtered = filtered.filter(s => s.hasApplied);
      } else if (filterStatus === 'not-applied') {
        filtered = filtered.filter(s => !s.hasApplied);
      }
    }

    // Apply sorting with applied students always at the top
    filtered.sort((a, b) => {
      // 1. PRIORITY: Current user who has applied comes first
      if (a.isCurrentUser && a.hasApplied && !(b.isCurrentUser && b.hasApplied)) {
        return -1;
      }
      if (b.isCurrentUser && b.hasApplied && !(a.isCurrentUser && a.hasApplied)) {
        return 1;
      }
      
      // 2. PRIORITY: Applied students come before non-applied
      if (a.hasApplied && !b.hasApplied) {
        return -1;
      }
      if (!a.hasApplied && b.hasApplied) {
        return 1;
      }
      
      // 3. Within same application status, apply user-selected sorting
      let compareValue = 0;
      
      switch (sortBy) {
        case 'name':
          compareValue = (a.name || '').localeCompare(b.name || '');
          break;
        case 'rollno':
          compareValue = (a.rollno || '').localeCompare(b.rollno || '');
          break;
        case 'branch':
          compareValue = (a.branch || '').localeCompare(b.branch || '');
          break;
        case 'year':
          compareValue = (a.year || '').localeCompare(b.year || '');
          break;
        case 'status':
          compareValue = (a.hasApplied === b.hasApplied) ? 0 : (a.hasApplied ? -1 : 1);
          break;
        default:
          compareValue = 0;
      }

      return sortOrder === 'asc' ? compareValue : -compareValue;
    });

    return filtered;
  }, [data?.students, sortBy, sortOrder, filterBranch, filterYear, filterStatus]);

  const toggleSortOrder = () => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  // Early returns AFTER all hooks
  if (isLoading) {
    return (
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      </Paper>
    );
  }

  if (error) {
    return (
      <Paper sx={{ p: 3 }}>
        <Alert severity="error">
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
            Failed to load eligible students
          </Typography>
          <Typography variant="body2">
            Please try refreshing the page. If the problem persists, contact support.
          </Typography>
        </Alert>
      </Paper>
    );
  }

  if (!data || !data.students || data.students.length === 0) {
    return (
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <People color="primary" />
          <Typography variant="h6">Eligible Students</Typography>
        </Box>
        <Alert severity="info">
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
            No eligible students found for this drive
          </Typography>
          <Typography variant="body2">
            This could mean:
          </Typography>
          <Box component="ul" sx={{ mt: 1, mb: 0, pl: 2 }}>
            <li>No students meet the eligibility criteria</li>
            <li>Students haven't completed their profiles (Roll Number, Branch, Year, CGPA required)</li>
            <li>The drive criteria are very specific</li>
          </Box>
        </Alert>
      </Paper>
    );
  }

  const { totalEligible } = data;

  return (
    <Paper sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <People color="primary" />
          <Typography variant="h6">Eligible Students</Typography>
        </Box>
        <Chip 
          label={`${filteredAndSortedStudents.length} of ${totalEligible} Eligible`} 
          color="primary" 
          size="small" 
        />
      </Box>

      {/* Sort and Filter Controls */}
      <Box sx={{ mb: 3 }}>
        <Stack 
          direction={{ xs: 'column', md: 'row' }} 
          spacing={1.5}
          flexWrap="wrap"
        >
          {/* Sort By */}
          <FormControl size="small" sx={{ minWidth: 140, flex: { xs: '1 1 100%', sm: '0 1 auto' } }}>
            <InputLabel id="sort-by-label">Sort By</InputLabel>
            <Select
              labelId="sort-by-label"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              label="Sort By"
            >
              <MenuItem value="name">Name</MenuItem>
              <MenuItem value="rollno">Roll Number</MenuItem>
              <MenuItem value="branch">Branch</MenuItem>
              <MenuItem value="year">Year</MenuItem>
              <MenuItem value="status">Status</MenuItem>
            </Select>
          </FormControl>

          {/* Sort Order */}
          <Tooltip title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}>
            <IconButton 
              onClick={toggleSortOrder} 
              color="primary"
              size="small"
              sx={{ 
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                height: 40,
                width: 40
              }}
            >
              {sortOrder === 'asc' ? <ArrowUpward fontSize="small" /> : <ArrowDownward fontSize="small" />}
            </IconButton>
          </Tooltip>

          {/* Filter by Branch */}
          <FormControl size="small" sx={{ minWidth: 140, flex: { xs: '1 1 100%', sm: '0 1 auto' } }}>
            <InputLabel id="filter-branch-label">Branch</InputLabel>
            <Select
              labelId="filter-branch-label"
              value={filterBranch}
              onChange={(e) => setFilterBranch(e.target.value)}
              label="Branch"
            >
              <MenuItem value="all">All Branches</MenuItem>
              {uniqueBranches.map(branch => (
                <MenuItem key={branch} value={branch}>{branch}</MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Filter by Year */}
          <FormControl size="small" sx={{ minWidth: 120, flex: { xs: '1 1 100%', sm: '0 1 auto' } }}>
            <InputLabel id="filter-year-label">Year</InputLabel>
            <Select
              labelId="filter-year-label"
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              label="Year"
            >
              <MenuItem value="all">All Years</MenuItem>
              {uniqueYears.map(year => (
                <MenuItem key={year} value={year}>{year}</MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Filter by Status */}
          <FormControl size="small" sx={{ minWidth: 130, flex: { xs: '1 1 100%', sm: '0 1 auto' } }}>
            <InputLabel id="filter-status-label">Status</InputLabel>
            <Select
              labelId="filter-status-label"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              label="Status"
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="applied">Applied</MenuItem>
              <MenuItem value="not-applied">Not Applied</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto', maxHeight: '600px' }}>
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table stickyHeader sx={{ minWidth: { xs: 650, sm: 750 } }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper', minWidth: 120 }}>Roll Number</TableCell>
                <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper', minWidth: 150 }}>Name</TableCell>
                <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Branch</TableCell>
                <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Year</TableCell>
                <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper' }} align="center">Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredAndSortedStudents.map((student, index) => (
                <TableRow
                  key={`${student.rollno}-${index}`}
                  sx={{
                    bgcolor: student.isCurrentUser && student.hasApplied ? 'action.selected' : 'inherit',
                    '&:hover': { bgcolor: 'action.hover' }
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {student.isCurrentUser && (
                        <Avatar sx={{ width: 24, height: 24, bgcolor: 'primary.main' }}>
                          <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>
                            You
                          </Typography>
                        </Avatar>
                      )}
                      <Typography variant="body2">{student.rollno || 'N/A'}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: student.isCurrentUser ? 600 : 400 }}>
                      {student.name || 'N/A'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={student.branch || 'N/A'}
                      size="small"
                      icon={<School fontSize="small" />}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{student.year || 'N/A'}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    {student.hasApplied ? (
                      <Chip
                        icon={<CheckCircle fontSize="small" />}
                        label="Applied"
                        color="success"
                        size="small"
                      />
                    ) : (
                      <Chip label="Not Applied" color="default" size="small" variant="outlined" />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {filteredAndSortedStudents.length === 0 && (
          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="body2">
              No students match the selected filters.
            </Typography>
          </Alert>
        )}

        {filteredAndSortedStudents.some(s => s.isCurrentUser && s.hasApplied) && (
          <Alert severity="success" sx={{ mt: 2 }}>
            <Typography variant="body2">
              <strong>You</strong> are highlighted in the list since you've applied to this drive.
            </Typography>
          </Alert>
        )}
      </Box>
    </Paper>
  );
};

export default EligibleStudentsList;

