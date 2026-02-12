import { useState } from 'react';
import {
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Typography,
  Box,
  Chip,
  Divider,
  IconButton,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button
} from '@mui/material';
import {
  Notifications,
  Business,
  Assignment,
  Announcement,
  Event,
  CheckCircle,
  Close
} from '@mui/icons-material';
import { formatDate, formatTimeAgo } from '../../utils/dateFormatter';
import { useNavigate } from 'react-router-dom';

const NotificationList = ({ notifications = [], onMarkAsRead, onDelete }) => {
  const navigate = useNavigate();
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, notificationId: null });

  const handleDeleteClick = (e, notificationId) => {
    e.stopPropagation();
    setDeleteConfirm({ open: true, notificationId });
  };

  const handleConfirmDelete = () => {
    if (deleteConfirm.notificationId) {
      onDelete(deleteConfirm.notificationId);
    }
    setDeleteConfirm({ open: false, notificationId: null });
  };

  const getIcon = (type) => {
    const icons = {
      Drive: <Business color="primary" />,
      Application: <Assignment color="info" />,
      Announcement: <Announcement color="warning" />,
      Interview: <Event color="success" />,
      General: <Notifications color="action" />
    };
    return icons[type] || icons.General;
  };

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      onMarkAsRead(notification.id);
    }
    if (notification.link) {
      navigate(notification.link);
    }
  };

  const groupedNotifications = notifications.reduce((groups, notification) => {
    const date = formatDate(notification.createdAt);
    if (!groups[date]) groups[date] = [];
    groups[date].push(notification);
    return groups;
  }, {});

  return (
    <Box>
      {Object.entries(groupedNotifications).map(([date, notifs]) => (
        <Box key={date} sx={{ mb: 3 }}>
          <Typography
            variant="subtitle2"
            color="text.secondary"
            sx={{ mb: 1, fontWeight: 600 }}
          >
            {date}
          </Typography>

          <Paper>
            <List disablePadding>
              {notifs.map((notification, index) => (
                <Box key={notification.id}>
                  <ListItem
                    onClick={() => handleNotificationClick(notification)}
                    sx={{
                      cursor: 'pointer',
                      bgcolor: notification.isRead ? 'transparent' : 'action.hover',
                      '&:hover': { bgcolor: 'action.selected' }
                    }}
                  >
                    <ListItemIcon>
                      {getIcon(notification.type)}
                    </ListItemIcon>

                    <ListItemText
                      primary={
                        <Box
                          component="span"
                          sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                        >
                          <Typography
                            component="span"
                            variant="body1"
                            sx={{ fontWeight: notification.isRead ? 400 : 600 }}
                          >
                            {notification.title}
                          </Typography>

                          {!notification.isRead && (
                            <Chip label="New" size="small" color="primary" />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box component="span">
                          <Typography
                            component="span"
                            variant="body2"
                            color="text.secondary"
                            display="block"
                          >
                            {notification.message}
                          </Typography>

                          <Typography
                            component="span"
                            variant="caption"
                            color="text.secondary"
                          >
                            {formatTimeAgo(notification.createdAt)}
                          </Typography>
                        </Box>
                      }
                    />

                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {!notification.isRead && (
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            onMarkAsRead(notification.id);
                          }}
                          title="Mark as read"
                        >
                          <CheckCircle fontSize="small" />
                        </IconButton>
                      )}
                      <IconButton
                        size="small"
                        onClick={(e) => handleDeleteClick(e, notification.id)}
                        title="Delete"
                      >
                        <Close fontSize="small" />
                      </IconButton>
                    </Box>
                  </ListItem>

                  {index < notifs.length - 1 && <Divider />}
                </Box>
              ))}
            </List>
          </Paper>
        </Box>
      ))}

      {notifications.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Notifications sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No notifications
          </Typography>
        </Paper>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, notificationId: null })}
      >
        <DialogTitle>Delete Notification?</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this notification? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirm({ open: false, notificationId: null })}>
            Cancel
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default NotificationList;
