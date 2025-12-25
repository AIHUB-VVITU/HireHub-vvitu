import { fetchClient } from './apiClient';

export const notificationService = {
  getNotifications: () =>
    fetchClient('/notifications'),

  markAsRead: (id) =>
    fetchClient(`/notifications/${id}/read`, {
      method: 'POST'
    }),
};
