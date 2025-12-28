import { fetchClient } from './apiClient';

export const notificationService = {
  getNotifications: () =>
    fetchClient('/notifications'),

  getUnreadCount: () =>
    fetchClient('/notifications/unread/count'),

  markAsRead: (id) =>
    fetchClient(`/notifications/${id}/read`, {
      method: 'POST'
    }),

  markAllAsRead: () =>
    fetchClient('/notifications/read-all', {
      method: 'POST',
    }),

  deleteNotification: (id) =>
    fetchClient(`/notifications/${id}`, {
      method: 'DELETE',
    }),

  broadcastNotification: (data) =>
    fetchClient('/notifications/broadcast', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
