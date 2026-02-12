import {
  Paper,
  Typography,
  Box,
  Switch,
  FormGroup,
  FormControlLabel,
  Divider,
  Button,
  CircularProgress
} from '@mui/material';
import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { notificationService } from '../../services/notificationService';
import toast from 'react-hot-toast';

const NotificationSettings = () => {
  const [settings, setSettings] = useState({
    email: {
      drives: true,
      applications: true,
      announcements: true,
      interviews: true,
      general: false
    },
    push: {
      drives: true,
      applications: true,
      announcements: true,
      interviews: true,
      general: false
    }
  });

  // Load existing settings
  const { data: savedSettings, isLoading } = useQuery({
    queryKey: ['notificationSettings'],
    queryFn: notificationService.getSettings
  });

  useEffect(() => {
    if (savedSettings) {
      setSettings(savedSettings);
    }
  }, [savedSettings]);

  const updateMutation = useMutation({
    mutationFn: notificationService.updateSettings,
    onSuccess: () => {
      toast.success('Settings updated successfully');
    },
    onError: () => {
      toast.error('Failed to update settings');
    }
  });

  const handleChange = (category, type) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [type]: !prev[category][type]
      }
    }));
  };

  const handleSave = () => {
    updateMutation.mutate(settings);
  };

  const notificationTypes = [
    { key: 'drives', label: 'Placement Drives', description: 'New drive postings and updates' },
    { key: 'applications', label: 'Applications', description: 'Application status changes and deadlines' },
    { key: 'announcements', label: 'Announcements', description: 'Important announcements from placement cell' },
    { key: 'interviews', label: 'Interviews', description: 'Interview schedules and reminders' },
    { key: 'general', label: 'General', description: 'Other notifications and updates' }
  ];

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
        Notification Settings
      </Typography>
      <Typography variant="body2" color="text.secondary" paragraph>
        Choose how you want to receive notifications
      </Typography>

      <Divider sx={{ my: 2 }} />

      {/* Email Notifications */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
          Email Notifications
        </Typography>
        <FormGroup>
          {notificationTypes.map(type => (
            <Box key={type.key} sx={{ mb: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.email[type.key]}
                    onChange={() => handleChange('email', type.key)}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body1">{type.label}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {type.description}
                    </Typography>
                  </Box>
                }
              />
            </Box>
          ))}
        </FormGroup>
      </Box>

      <Divider sx={{ my: 2 }} />

      {/* Push Notifications */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
          Push Notifications
        </Typography>
        <FormGroup>
          {notificationTypes.map(type => (
            <Box key={type.key} sx={{ mb: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.push[type.key]}
                    onChange={() => handleChange('push', type.key)}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body1">{type.label}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {type.description}
                    </Typography>
                  </Box>
                }
              />
            </Box>
          ))}
        </FormGroup>
      </Box>

      <Divider sx={{ my: 2 }} />

      <Button
        variant="contained"
        onClick={handleSave}
        disabled={updateMutation.isPending}
      >
        {updateMutation.isPending ? 'Saving...' : 'Save Settings'}
      </Button>
    </Paper>
  );
};

export default NotificationSettings;
