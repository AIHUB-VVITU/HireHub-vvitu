import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Alert
} from '@mui/material';
import {
  PriorityHigh,
  Announcement,
  ChevronRight,
  Circle,
  Business,
  Update,
  Check
} from '@mui/icons-material';
import { formatDate } from '../../utils/dateFormatter';
import { useNavigate } from 'react-router-dom';

const AnnouncementCard = ({ announcement }) => {
  const navigate = useNavigate();

  const getPriorityColor = () => {
    const colors = {
      High: 'error',
      Medium: 'warning',
      Low: 'info'
    };
    return colors[announcement.priority] || 'default';
  };

  const getPriorityIcon = () => {
    if (announcement.priority === 'High') return <PriorityHigh />;
    return <Announcement />;
  };

  const getStatusBadge = () => {
    const statusConfig = {
      'Initial': { color: 'info', icon: <Announcement sx={{ fontSize: 16 }} /> },
      'Updated': { color: 'warning', icon: <Update sx={{ fontSize: 16 }} /> },
      'Final': { color: 'success', icon: <Check sx={{ fontSize: 16 }} /> }
    };
    
    const config = statusConfig[announcement.updateStatus] || statusConfig['Initial'];
    
    return (
      <Chip
        label={announcement.updateStatus || 'Initial'}
        color={config.color}
        size="small"
        icon={config.icon}
        variant="outlined"
      />
    );
  };

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        transition: 'all 0.3s',
        bgcolor: announcement.isRead ? 'background.paper' : 'action.hover',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 4
        }
      }}
      onClick={() => navigate(`/announcements/${announcement.id}`)}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        {/* Outdated Warning */}
        {announcement.isOutdated && (
          <Alert severity="error" sx={{ mb: 2 }} icon={false}>
            <Typography variant="caption">
              ⚠️ This announcement is outdated. A newer version is available.
            </Typography>
          </Alert>
        )}

        {/* Update Info */}
        {announcement.supersedes && !announcement.isOutdated && (
          <Alert severity="info" sx={{ mb: 2 }} icon={false}>
            <Typography variant="caption">
              ℹ️ This is an updated version of a previous announcement
            </Typography>
          </Alert>
        )}

        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', flexGrow: 1 }}>
            <Chip
              label={announcement.priority}
              color={getPriorityColor()}
              size="small"
              icon={getPriorityIcon()}
            />
            {getStatusBadge()}
            {announcement.version > 1 && (
              <Chip label={`v${announcement.version}`} size="small" variant="outlined" />
            )}
            {!announcement.isRead && (
              <Circle sx={{ fontSize: 8, color: 'primary.main' }} />
            )}
          </Box>
          <IconButton size="small">
            <ChevronRight />
          </IconButton>
        </Box>

        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          {announcement.title}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mb: 2,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
        >
          {announcement.content}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Typography variant="caption" color="text.secondary">
            {formatDate(announcement.createdAt)}
          </Typography>
          {announcement.relatedDrive && (
            <Chip
              icon={<Business sx={{ fontSize: 16 }} />}
              label="Has Related Drive"
              size="small"
              color="primary"
              variant="outlined"
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default AnnouncementCard;
