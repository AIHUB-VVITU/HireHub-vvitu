import { useState } from 'react';
import { Box, Typography, Paper, Chip, FormControl, Select, MenuItem } from '@mui/material';
import { Campaign, AccessTime, Person } from '@mui/icons-material';
import { formatDate } from '../../../utils/dateFormatter';

const UpdatesTab = ({ drive }) => {
  const [sortOrder, setSortOrder] = useState('latest');

  const defaultUpdates = [{
    title: 'Drive Announcement',
    content: `${drive.company} placement drive is now open. Review eligibility and apply before deadline.`,
    postedBy: 'Placement Team',
    date: drive.openingDate || new Date(),
    type: 'info'
  }];

  const updates = drive.updates || defaultUpdates;
  const sortedUpdates = [...updates].sort((a, b) => {
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);
    return sortOrder === 'latest' ? dateB - dateA : dateA - dateB;
  });

  const getUpdateTypeColor = (type) => {
    const colors = { urgent: 'error', important: 'warning', info: 'info', success: 'success' };
    return colors[type] || 'info';
  };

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
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {sortedUpdates.map((update, index) => (
            <Paper key={index} sx={{ p: 1.5, border: 1, borderColor: 'divider', borderLeft: 3, borderLeftColor: `${getUpdateTypeColor(update.type)}.main` }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                <Typography variant="caption" sx={{ fontWeight: 600 }}>{update.title}</Typography>
                {update.type && <Chip label={update.type.toUpperCase()} color={getUpdateTypeColor(update.type)} size="small" sx={{ height: 18, fontSize: '0.65rem' }} />}
              </Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>{update.content}</Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                  <AccessTime sx={{ fontSize: 12 }} color="action" />
                  <Typography variant="caption" color="text.secondary">
                    {formatDate(update.date)}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Person fontSize="small" color="action" />
                  <Typography variant="caption" color="text.secondary">
                    Posted by: <strong>{update.postedBy || 'Placement Team'}</strong>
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
