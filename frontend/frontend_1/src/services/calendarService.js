// services/calendarService.js

import { fetchClient } from './apiClient';

export const calendarService = {
  getAllEvents: () =>
    fetchClient('/calendar/events'),

  getUpcomingEvents: (limit = 5) =>
    fetchClient(`/calendar/events?upcoming=1&limit=${limit}`),

  updateRSVP: (eventId, response) =>
    fetchClient(`/calendar/events/${eventId}/rsvp`, {
      method: 'POST',
      body: JSON.stringify({ response }),
    }),
};
