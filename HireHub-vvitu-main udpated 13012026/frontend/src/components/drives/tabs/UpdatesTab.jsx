import { useState } from 'react';
import { Box, Typography, Paper, Chip, FormControl, Select, MenuItem, CircularProgress, Alert } from '@mui/material';
import { Campaign, AccessTime, Person } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { driveService } from '../../../services/driveService';
import { formatDate } from '../../../utils/dateFormatter';

const UpdatesTab = ({ drive }) => {
  const [sortOrder, setSortOrder] = useState('latest');

  // Fetch updates from API
  const { data: updatesData, isLoading, error } = useQuery({
    queryKey: ['drive-updates', drive.id],
    queryFn: () => driveService.getDriveUpdates(drive.id),
    enabled: !!drive.id
  });

  const defaultUpdates = [{
    content: `${drive.company} placement drive is now open. Review eligibility and apply before deadline.`,
    postedBy: { name: 'Placement Team', role: 'Placement Team' },
    createdAt: drive.openingDate || new Date().toISOString(),
  }];

  // Use API data if available, otherwise use default
  const updates = (updatesData && updatesData.length > 0) ? updatesData : defaultUpdates;
  
  const sortedUpdates = [...updates].sort((a, b) => {
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);
    return sortOrder === 'latest' ? dateB - dateA : dateA - dateB;
  });

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ fontSize: '0.8rem' }}>
        Failed to load updates. Please try again.
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Campaign fontSize="small" /> Updates
        </Typography>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <Select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} sx={{ fontSize: '0.75rem', py: 0.5 }}>
            <MenuItem value="latest">Latest</MenuItem>
            <MenuItem value="oldest">Oldest</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {sortedUpdates.length === 0 ? (
        <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'background.paper' }}>
          <Typography variant="caption" color="text.secondary">No updates available</Typography>
        </Paper>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, maxHeight: 400, overflow: 'auto' }}>
          {sortedUpdates.map((update, index) => (
            <Paper key={update.id || index} sx={{ p: 1.5, border: 1, borderColor: 'divider', borderLeft: 3, borderLeftColor: 'info.main' }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, whiteSpace: 'pre-line' }}>
                {update.content}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                  <AccessTime sx={{ fontSize: 12 }} color="action" />
                  <Typography variant="caption" color="text.secondary">
                    {formatDate(update.createdAt)}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Person fontSize="small" color="action" />
                  <Typography variant="caption" color="text.secondary">
                    Posted by: <strong>{update.postedBy?.name || 'Placement Team'}</strong>
                  </Typography>
                </Box>
              </Box>
            </Paper>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default UpdatesTab;
