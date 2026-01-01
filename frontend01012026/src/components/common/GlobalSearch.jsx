import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Typography,
  Box,
  Chip,
  InputAdornment,
  IconButton
} from '@mui/material';
import {
  Search,
  Close,
  Business,
  Assignment,
  Description,
  Announcement as AnnouncementIcon,
  Person
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { driveService } from '../../services/driveService';
import { applicationService } from '../../services/applicationService';
import { announcementService } from '../../services/announcementService';

const GlobalSearch = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const { data: drives = [] } = useQuery({
    queryKey: ['drives'],
    queryFn: driveService.getAllDrives
  });

  const { data: applications = [] } = useQuery({
    queryKey: ['applications'],
    queryFn: applicationService.getMyApplications
  });

  const { data: announcements = [] } = useQuery({
    queryKey: ['announcements'],
    queryFn: announcementService.getAllAnnouncements
  });

  const getIcon = (type) => {
    const icons = {
      drive: <Business color="primary" />,
      application: <Assignment color="info" />,
      announcement: <AnnouncementIcon color="warning" />,
      document: <Description color="success" />
    };
    return icons[type] || <Business />;
  };

  // Search across all data
  const searchResults = [];

  if (searchTerm.length >= 2) {
    const term = searchTerm.toLowerCase();

    // Search drives
    drives.forEach(drive => {
      if (!drive) return;
      const company = (drive.company || '').toLowerCase();
      const role = (drive.role || '').toLowerCase();
      const location = Array.isArray(drive.location) 
        ? drive.location.join(', ').toLowerCase() 
        : (drive.location || '').toLowerCase();
      
      if (company.includes(term) || role.includes(term) || location.includes(term)) {
        searchResults.push({
          type: 'drive',
          id: drive.id,
          title: `${drive.company || 'Unknown'} - ${drive.role || 'Unknown Role'}`,
          subtitle: `${Array.isArray(drive.location) ? drive.location.join(', ') : (drive.location || 'Unknown')} • ₹${drive.ctc || 0} LPA`,
          link: `/drives/${drive.id}`
        });
      }
    });

    // Search applications
    applications.forEach(app => {
      if (!app) return;
      const company = (app.companyName || app.company || '').toLowerCase();
      const position = (app.role || app.position || '').toLowerCase();
      
      if (company.includes(term) || position.includes(term)) {
        searchResults.push({
          type: 'application',
          id: app._id || app.id,
          title: `${app.companyName || app.company || 'Unknown'} - ${app.role || app.position || 'Unknown Role'}`,
          subtitle: `Status: ${app.status || 'Unknown'}`,
          link: `/applications/${app._id || app.id}`
        });
      }
    });

    // Search announcements
    announcements.forEach(announcement => {
      if (!announcement) return;
      const title = (announcement.title || '').toLowerCase();
      const content = (announcement.content || '').toLowerCase();
      
      if (title.includes(term) || content.includes(term)) {
        searchResults.push({
          type: 'announcement',
          id: announcement._id || announcement.id,
          title: announcement.title || 'Untitled',
          subtitle: (announcement.content || '').substring(0, 100) + '...',
          link: `/announcements/${announcement._id || announcement.id}`
        });
      }
    });
  }

  const handleResultClick = (result) => {
    navigate(result.link);
    onClose();
    setSearchTerm('');
  };

  const handleClose = () => {
    onClose();
    setSearchTerm('');
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      disableEnforceFocus
      PaperProps={{
        sx: { position: 'fixed', top: 80 }
      }}
      aria-labelledby="global-search-dialog-title"
      aria-describedby="global-search-dialog-description"
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6">Search Everything</Typography>
          <IconButton onClick={handleClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 0 }}>
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <TextField
            fullWidth
            placeholder="Search drives, applications, announcements..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              )
            }}
          />
        </Box>

        <Box sx={{ minHeight: 300, maxHeight: 500, overflow: 'auto' }}>
          {searchTerm.length < 2 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Search sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
              <Typography variant="body2" color="text.secondary">
                Type at least 2 characters to search
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                Search across drives, applications, and announcements
              </Typography>
            </Box>
          ) : searchResults.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                No results found for "{searchTerm}"
              </Typography>
            </Box>
          ) : (
            <List>
              {searchResults.map((result, index) => (
                <ListItem
                  key={`${result.type}-${result.id}-${index}`}
                  disablePadding
                >
                  <ListItemButton
                    onClick={() => handleResultClick(result)}
                    sx={{
                      '&:hover': {
                        bgcolor: 'action.hover'
                      }
                    }}
                  >
                  <ListItemIcon>
                    {getIcon(result.type)}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body1">{result.title}</Typography>
                        <Chip
                          label={result.type}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                    }
                    secondary={result.subtitle}
                  />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          )}
        </Box>

        <Box sx={{ p: 1.5, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary">
            {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default GlobalSearch;
