// services/announcementService.js
import { fetchClient } from './apiClient';

export const announcementService = {
  getAllAnnouncements: () =>
    fetchClient('/announcements'),

  getAnnouncementByIdWithFallback: (id) =>
    fetchClient(`/announcements/${id}`),

  markAsRead: (id) =>
    fetchClient(`/announcements/${id}/read`, {
      method: 'POST',
    }),
};
