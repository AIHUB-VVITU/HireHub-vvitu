// services/calendarService.js

import { fetchClient } from './apiClient';

export const calendarService = {
  getAllEvents: () =>
    fetchClient('/api/student/calendar/events'),

  getEventsInRange: (startDate, endDate) =>
    fetchClient(`/api/student/calendar/events/range?start=${startDate}&end=${endDate}`),

  getUpcomingEvents: (limit = 5) =>
    fetchClient(`/api/student/calendar/events?upcoming=1&limit=${limit}`),

  checkConflicts: (data) =>
    fetchClient('/api/student/calendar/conflicts/check', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  createEvent: (data) =>
    fetchClient('/api/student/calendar/events', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateEvent: (id, data) =>
    fetchClient(`/api/student/calendar/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteEvent: (id) =>
    fetchClient(`/api/student/calendar/events/${id}`, {
      method: 'DELETE',
    }),

  suggestAlternativeSlots: (data) =>
    fetchClient('/api/student/calendar/conflicts/suggest', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  toggleImportant: (eventId, isImportant) =>
    fetchClient(`/api/student/calendar/events/${eventId}/toggle-important`, {
      method: 'POST',
      body: JSON.stringify({ isImportant }),
    }),
};
