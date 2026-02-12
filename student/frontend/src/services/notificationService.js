import { fetchClient } from './apiClient';

export const notificationService = {
  getNotifications: () =>
    fetchClient('/api/student/notifications'),

  getUnreadCount: () =>
    fetchClient('/api/student/notifications/unread-count'),

  markAsRead: (id) =>
    fetchClient(`/api/student/notifications/${id}/read`, {
      method: 'PATCH'
    }),

  markAllAsRead: () =>
    fetchClient('/api/student/notifications/mark-all-read', {
      method: 'PATCH',
    }),

  deleteNotification: (id) =>
    fetchClient(`/api/student/notifications/${id}`, {
      method: 'DELETE',
    }),

  updateSettings: (settings) => {
    // For now, store in localStorage since backend endpoint doesn't exist
    localStorage.setItem('notificationSettings', JSON.stringify(settings));
    return Promise.resolve({ success: true, settings });
  },

  getSettings: () => {
    const stored = localStorage.getItem('notificationSettings');
    if (stored) {
      return Promise.resolve(JSON.parse(stored));
    }
    // Default settings
    return Promise.resolve({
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
  },

  broadcastNotification: (data) =>
    fetchClient('/notifications/broadcast', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
