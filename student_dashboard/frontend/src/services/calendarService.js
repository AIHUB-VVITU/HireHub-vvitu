// services/calendarService.js

import { fetchClient } from './apiClient';

export const calendarService = {
  getAllEvents: () =>
    fetchClient('/calendar/events'),

  getEventsInRange: (startDate, endDate) =>
    fetchClient(`/calendar/events/range?start=${startDate}&end=${endDate}`),

  getUpcomingEvents: (limit = 5) =>
    fetchClient(`/calendar/events?upcoming=1&limit=${limit}`),

  checkConflicts: (data) =>
    fetchClient('/calendar/conflicts/check', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  createEvent: (data) =>
    fetchClient('/calendar/events', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateEvent: (id, data) =>
    fetchClient(`/calendar/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteEvent: (id) =>
    fetchClient(`/calendar/events/${id}`, {
      method: 'DELETE',
    }),

  suggestAlternativeSlots: (data) =>
    fetchClient('/calendar/conflicts/suggest', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  toggleImportant: (eventId, isImportant) =>
    fetchClient(`/calendar/events/${eventId}/toggle-important`, {
      method: 'POST',
      body: JSON.stringify({ isImportant }),
    }),
};
