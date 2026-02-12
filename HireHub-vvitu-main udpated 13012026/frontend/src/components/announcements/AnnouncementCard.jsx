import { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Alert,
  Button,
  Collapse,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip
} from '@mui/material';
import {
  PriorityHigh,
  Announcement,
  ChevronRight,
  Circle,
  Business,
  Update,
  Check,
  ExpandMore,
  ExpandLess,
  Bookmark,
  BookmarkBorder,
  CalendarToday,
  MoreVert,
  Share,
  ContentCopy
} from '@mui/icons-material';
import { formatDate } from '../../utils/dateFormatter';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const AnnouncementCard = ({ announcement, compact = false }) => {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);

  const isLongContent = announcement.content && announcement.content.length > 200;
  const showReadMore = compact && isLongContent && !expanded;

  const handleExpand = (e) => {
    e.stopPropagation();
    setExpanded(!expanded);
  };

  const handleBookmark = (e) => {
    e.stopPropagation();
    setBookmarked(!bookmarked);
    toast.success(bookmarked ? 'Removed from bookmarks' : 'Bookmarked for later');
  };

  const handleMenuOpen = (e) => {
    e.stopPropagation();
    setMenuAnchor(e.currentTarget);
  };

  const handleMenuClose = (e) => {
    e?.stopPropagation();
    setMenuAnchor(null);
  };

  const handleCopyToClipboard = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`${announcement.title}\n\n${announcement.content}`);
    toast.success('Copied to clipboard');
    handleMenuClose();
  };

  const handleExportToCalendar = (e) => {
    e.stopPropagation();
    // Create ICS calendar event
    const icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${announcement.title}\nDESCRIPTION:${announcement.content}\nEND:VEVENT\nEND:VCALENDAR`;
    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${announcement.title.replace(/[^a-z0-9]/gi, '_')}.ics`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Event exported to calendar');
    handleMenuClose();
  };

  const handleShare = (e) => {
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({
        title: announcement.title,
        text: announcement.content,
        url: window.location.href
      });
    } else {
      handleCopyToClipboard(e);
    }
    handleMenuClose();
  };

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
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <Tooltip title={bookmarked ? 'Remove bookmark' : 'Bookmark'}>
              <IconButton size="small" onClick={handleBookmark}>
                {bookmarked ? <Bookmark color="warning" /> : <BookmarkBorder />}
              </IconButton>
            </Tooltip>
            <Tooltip title="More options">
              <IconButton size="small" onClick={handleMenuOpen}>
                <MoreVert />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          {announcement.title}
        </Typography>

        <Collapse in={!compact || expanded} collapsedSize={compact ? 60 : undefined}>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mb: 2,
              whiteSpace: 'pre-line',
              lineHeight: 1.6
            }}
          >
            {announcement.content}
          </Typography>
        </Collapse>

        {showReadMore && (
          <Button
            size="small"
            onClick={handleExpand}
            endIcon={<ExpandMore />}
            sx={{ mb: 1 }}
          >
            Read more
          </Button>
        )}

        {compact && expanded && isLongContent && (
          <Button
            size="small"
            onClick={handleExpand}
            endIcon={<ExpandLess />}
            sx={{ mb: 1 }}
          >
            Show less
          </Button>
        )}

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

      {/* Action Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
        onClick={(e) => e.stopPropagation()}
      >
        <MenuItem onClick={handleCopyToClipboard}>
          <ListItemIcon>
            <ContentCopy fontSize="small" />
          </ListItemIcon>
          <ListItemText>Copy to clipboard</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleExportToCalendar}>
          <ListItemIcon>
            <CalendarToday fontSize="small" />
          </ListItemIcon>
          <ListItemText>Export to calendar</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleShare}>
          <ListItemIcon>
            <Share fontSize="small" />
          </ListItemIcon>
          <ListItemText>Share</ListItemText>
        </MenuItem>
      </Menu>
    </Card>
  );
};

export default AnnouncementCard;
