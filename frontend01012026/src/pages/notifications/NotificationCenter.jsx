import { useState } from 'react';
import { Box, Typography, Button, Tabs, Tab, Grid } from '@mui/material';
import { CheckCircle, Settings as SettingsIcon } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '../../services/notificationService';
import NotificationList from '../../components/notifications/NotificationList';
import NotificationSettings from '../../components/notifications/NotificationSettings';
import Loading from '../../components/common/Loading';
import toast from 'react-hot-toast';

const NotificationCenter = () => {
  const queryClient = useQueryClient();
  const [tabValue, setTabValue] = useState(0);
  const [showSettings, setShowSettings] = useState(false);

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationService.getNotifications
  });

  const markAsReadMutation = useMutation({
    mutationFn: notificationService.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
    }
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: notificationService.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
      toast.success('All notifications marked as read');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: notificationService.deleteNotification,
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
      toast.success('Notification deleted');
    }
  });

  const filteredNotifications = notifications.filter(n => {
    if (tabValue === 0) return !n.isRead; // Unread
    if (tabValue === 1) return true; // All
    return true;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (isLoading) return <Loading />;

  if (showSettings) {
    return (
      <Box>
        <Button
          startIcon={<CheckCircle />}
          onClick={() => setShowSettings(false)}
          sx={{ mb: 2 }}
        >
          Back to Notifications
        </Button>
        <NotificationSettings />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Notifications
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {unreadCount > 0 && (
            <Button
              variant="outlined"
              startIcon={<CheckCircle />}
              onClick={() => markAllAsReadMutation.mutate()}
              disabled={markAllAsReadMutation.isPending}
            >
              Mark All as Read
            </Button>
          )}
          <Button
            variant="outlined"
            startIcon={<SettingsIcon />}
            onClick={() => setShowSettings(true)}
          >
            Settings
          </Button>
        </Box>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label={`Unread (${unreadCount})`} />
          <Tab label={`All (${notifications.length})`} />
        </Tabs>
      </Box>

      <NotificationList
        notifications={filteredNotifications}
        onMarkAsRead={markAsReadMutation.mutate}
        onDelete={deleteMutation.mutate}
      />
    </Box>
  );
};

export default NotificationCenter;
