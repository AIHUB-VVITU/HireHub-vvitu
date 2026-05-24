import { fetchClient } from './apiClient';

const BASE = '/api/meetings';

export const meetingService = {
  getMyMeetings: async () => fetchClient(`${BASE}/me`),
  getApprovedMeetings: async () => fetchClient(`${BASE}/approved`),
  createMeeting: async (payload) => fetchClient(`${BASE}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  updateMeeting: async (id, payload) => fetchClient(`${BASE}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  }),
  deleteMeeting: async (id) => fetchClient(`${BASE}/${id}`, { method: 'DELETE' }),
  markMeetingRead: async (id) => fetchClient(`${BASE}/${id}/read`, { method: 'POST' }),
  getUnreadMeetingCount: async () => fetchClient(`${BASE}/unread-count`),
};

// Named exports for compatibility with collaborator-provided components
export const getMyMeetings = meetingService.getMyMeetings;
export const getApprovedMeetings = meetingService.getApprovedMeetings;
export const createMeeting = meetingService.createMeeting;
export const updateMeeting = meetingService.updateMeeting;
export const deleteMeeting = meetingService.deleteMeeting;
export const markMeetingRead = meetingService.markMeetingRead;
export const getUnreadMeetingCount = meetingService.getUnreadMeetingCount;

// Director endpoints
export const getPendingMeetings = async () => fetchClient(`${BASE}/pending`);
export const approveMeeting = async (id) => fetchClient(`${BASE}/${id}/approve`, { method: 'POST' });
export const rejectMeeting = async (id, reason) => fetchClient(`${BASE}/${id}/reject`, {
  method: 'POST',
  body: JSON.stringify({ action: 'reject', reason }),
});
export const getRejectedMeetings = async () => fetchClient(`${BASE}/rejected`);

export default meetingService;
