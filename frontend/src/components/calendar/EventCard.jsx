import { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Button,
  Stack
} from '@mui/material';
import {
  Event,
  AccessTime,
  LocationOn,
  Business,
  EventAvailable,
  VideoCall,
  Check,
  Close as CloseIcon,
  HelpOutline
} from '@mui/icons-material';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import EventDetailModal from './EventDetailModal';

const EventCard = ({ event, onRSVP }) => {
  const navigate = useNavigate();
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const getTypeColor = () => {
    const colors = {
      'Interview': 'success',
      'Drive': 'primary',
      'Deadline': 'error',
      'Announcement': 'warning',
      'Other': 'info'
    };
    return colors[event.type] || 'default';
  };

  const getTypeIcon = () => {
    const icons = {
      'Interview': <Event />,
      'Drive': <Business />,
      'Deadline': <AccessTime />,
      'Announcement': <EventAvailable />
    };
    return icons[event.type] || <Event />;
  };

  const handleViewDetails = () => {
    setDetailModalOpen(true);
  };

  const handleJoinMeeting = () => {
    if (event.onlineMeeting?.joinUrl) {
      window.open(event.onlineMeeting.joinUrl, '_blank');
    }
  };

  const getProviderBadge = () => {
    if (!event.onlineMeeting) return null;
    
    const providerInfo = {
      teams: { label: 'Teams', color: '#5B5FC7' },
      zoom: { label: 'Zoom', color: '#2D8CFF' },
      meet: { label: 'Meet', color: '#34A853' },
      hackerrank: { label: 'HackerRank', color: '#1BA94C' }
    };

    const info = providerInfo[event.onlineMeeting.provider] || { label: 'Online', color: '#666' };
    
    return (
      <Chip
        size="small"
        label={info.label}
        sx={{ bgcolor: info.color, color: 'white', fontSize: '0.7rem' }}
        icon={<VideoCall sx={{ color: 'white !important' }} />}
      />
    );
  };

  const getRSVPChip = () => {
    const currentUser = event.attendees?.find(a => a.id === sessionStorage.getItem('userEmail'));
    if (!currentUser) return null;

    const rsvpInfo = {
      accepted: { label: 'Accepted', color: 'success', icon: <Check sx={{ fontSize: 14 }} /> },
      declined: { label: 'Declined', color: 'error', icon: <CloseIcon sx={{ fontSize: 14 }} /> },
      tentative: { label: 'Tentative', color: 'warning', icon: <HelpOutline sx={{ fontSize: 14 }} /> },
      none: { label: 'No response', color: 'default', icon: null }
    };

    const info = rsvpInfo[currentUser.response] || rsvpInfo.none;

    return (
      <Chip
        size="small"
        label={info.label}
        color={info.color}
        icon={info.icon}
        variant="outlined"
      />
    );
  };

  return (
    <Card
      sx={{
        height: '100%',
        borderLeft: 4,
        borderColor: `${getTypeColor()}.main`,
        '&:hover': {
          boxShadow: 3
        }
      }}
    >
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Stack direction="row" spacing={0.5} flexWrap="wrap">
            <Chip
              label={event.type}
              color={getTypeColor()}
              size="small"
              icon={getTypeIcon()}
            />
            {getProviderBadge()}
            {getRSVPChip()}
          </Stack>
          <Typography variant="caption" color="text.secondary">
            {format(new Date(event.startTime), 'MMM dd, yyyy')}
          </Typography>
        </Box>

        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          {event.title}
        </Typography>

        {event.description && (
          <Typography variant="body2" color="text.secondary" paragraph>
            {event.description}
          </Typography>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {event.time && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AccessTime sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                {event.time}
              </Typography>
            </Box>
          )}

          {event.location && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                {event.location}
              </Typography>
            </Box>
          )}

          {event.company && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Business sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                {event.company}
              </Typography>
            </Box>
          )}
        </Box>

        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          {event.onlineMeeting && (
            <Button
              size="small"
              variant="contained"
              startIcon={<VideoCall />}
              onClick={handleJoinMeeting}
            >
              Join
            </Button>
          )}
          <Button
            size="small"
            variant="outlined"
            onClick={handleViewDetails}
          >
            View Details
          </Button>
        </Stack>
      </CardContent>

      {/* Event Detail Modal */}
      <EventDetailModal
        event={event}
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        onRSVP={onRSVP}
      />
    </Card>
  );
};

export default EventCard;
