import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Paper,
  Typography,
  Box,
  Divider,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Stack,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Tooltip
} from '@mui/material';
import {
  Announcement,
  Add,
  Person,
  AccessTime,
  Edit as EditIcon,
  Sort,
  ArrowUpward,
  ArrowDownward,
  FilterList
} from '@mui/icons-material';
import { driveService } from '../../services/driveService';
import { formatDate } from '../../utils/dateFormatter';
import toast from 'react-hot-toast';

const DriveUpdateItem = ({ update }) => {
  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
        <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
          <Person />
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {update.postedBy?.name || 'Placement Team'}
            </Typography>
            <Chip
              label={update.postedBy?.role || 'Placement Team'}
              size="small"
              color="primary"
              variant="outlined"
            />
            <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
              <AccessTime sx={{ fontSize: 14, verticalAlign: 'middle', mr: 0.5 }} />
              {formatDate(update.createdAt)}
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
            {update.content}
          </Typography>
        </Box>
      </Box>
      <Divider sx={{ mt: 2 }} />
    </Box>
  );
};

const DriveUpdateForm = ({ driveId, open, onClose }) => {
  const [content, setContent] = useState('');
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (content) => driveService.createDriveUpdate(driveId, content),
    onSuccess: () => {
      queryClient.invalidateQueries(['drive-updates', driveId]);
      toast.success('Update posted successfully');
      setContent('');
      onClose();
    },
    onError: (error) => {
      const message = error?.response?.data?.detail || 'Failed to post update';
      if (message.includes('Placement team access required')) {
        toast.error('Only placement team members can post updates');
      } else {
        toast.error(message);
      }
    }
  });

  const handleSubmit = () => {
    if (!content.trim()) {
      toast.error('Please enter update content');
      return;
    }
    createMutation.mutate(content);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth disableEnforceFocus>
      <DialogTitle>Post Drive Update</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          multiline
          rows={6}
          placeholder="Enter update about this drive (e.g., shortlisting results, test schedule, interview rounds, venue changes...)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          sx={{ mt: 1 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={createMutation.isPending}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={createMutation.isPending || !content.trim()}
          startIcon={createMutation.isPending ? <CircularProgress size={16} /> : <Add />}
        >
          Post Update
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const DriveUpdatesFeed = ({ driveId, showAddButton = false }) => {
  const [formOpen, setFormOpen] = useState(false);
  const [sortBy, setSortBy] = useState('date-desc');
  const [filterRole, setFilterRole] = useState('all');

  const { data: updates = [], isLoading, error } = useQuery({
    queryKey: ['drive-updates', driveId],
    queryFn: () => driveService.getDriveUpdates(driveId),
    enabled: !!driveId
  });

  // Get unique roles for filter
  const uniqueRoles = useMemo(() => {
    const roles = [...new Set(updates.map(u => u.postedBy?.role).filter(Boolean))];
    return roles.sort();
  }, [updates]);

  // Filter and sort updates
  const filteredAndSortedUpdates = useMemo(() => {
    let filtered = [...updates];

    // Apply role filter
    if (filterRole !== 'all') {
      filtered = filtered.filter(u => u.postedBy?.role === filterRole);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      
      switch (sortBy) {
        case 'date-desc':
          return dateB - dateA; // Newest first
        case 'date-asc':
          return dateA - dateB; // Oldest first
        case 'author':
          return (a.postedBy?.name || '').localeCompare(b.postedBy?.name || '');
        default:
          return dateB - dateA;
      }
    });

    return filtered;
  }, [updates, sortBy, filterRole]);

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
        <Alert severity="error">Failed to load updates</Alert>
      </Paper>
    );
  }

  return (
    <>
      <Paper sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Announcement color="primary" />
            <Typography variant="h6">Drive Updates</Typography>
            <Chip label={filteredAndSortedUpdates.length} color="primary" size="small" />
          </Box>
          {showAddButton && (
            <Button
              variant="contained"
              size="small"
              startIcon={<Add />}
              onClick={() => setFormOpen(true)}
            >
              Post Update
            </Button>
          )}
        </Box>

        {/* Sort and Filter Controls */}
        <Stack 
          direction={{ xs: 'column', sm: 'row' }} 
          spacing={2} 
          sx={{ mb: 3 }}
        >
          {/* Sort By */}
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel id="sort-updates-label">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Sort fontSize="small" /> Sort By
              </Box>
            </InputLabel>
            <Select
              labelId="sort-updates-label"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              label="Sort By"
            >
              <MenuItem value="date-desc">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ArrowDownward fontSize="small" /> Newest First
                </Box>
              </MenuItem>
              <MenuItem value="date-asc">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ArrowUpward fontSize="small" /> Oldest First
                </Box>
              </MenuItem>
              <MenuItem value="author">By Author Name</MenuItem>
            </Select>
          </FormControl>

          {/* Filter by Role */}
          {uniqueRoles.length > 0 && (
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel id="filter-role-label">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <FilterList fontSize="small" /> Posted By
                </Box>
              </InputLabel>
              <Select
                labelId="filter-role-label"
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                label="Posted By"
              >
                <MenuItem value="all">All Roles</MenuItem>
                {uniqueRoles.map(role => (
                  <MenuItem key={role} value={role}>{role}</MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </Stack>

        <Box sx={{ flex: 1, overflow: 'auto', maxHeight: '600px' }}>
          {updates.length === 0 ? (
            <Alert severity="info">
              No updates posted yet. Check back later for important announcements about this drive.
            </Alert>
          ) : filteredAndSortedUpdates.length === 0 ? (
            <Alert severity="info">
              No updates match the selected filters.
            </Alert>
          ) : (
            <Stack spacing={0}>
              {filteredAndSortedUpdates.map((update) => (
                <DriveUpdateItem key={update.id} update={update} />
              ))}
            </Stack>
          )}
        </Box>
      </Paper>

      {showAddButton && (
        <DriveUpdateForm
          driveId={driveId}
          open={formOpen}
          onClose={() => setFormOpen(false)}
        />
      )}
    </>
  );
};

export default DriveUpdatesFeed;

