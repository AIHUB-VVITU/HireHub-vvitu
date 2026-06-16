/**
 * Counselor Service
 *
 * Handles API calls for counselor dashboard, students management, analytics, and calendar
 */

import { fetchClient } from './apiClient';

/**
 * Get counselor dashboard statistics
 * @returns {Promise} Dashboard stats object
 *
 * Expected response:
 * {
 *   assignedStudents: number,
 *   placedStudents: number,
 *   placementRate: number,
 *   activeApplications: number
 * }
 */
export const getCounselorDashboard = async () => {
  return fetchClient('/api/counselor/dashboard');
};

/**
 * Get all assigned students for the counselor
 * @returns {Promise} Object with students array
 *
 * Expected response:
 * {
 *   success: boolean,
 *   students: Array<{
 *     _id: string,
 *     firstName: string,
 *     lastName: string,
 *     rollNumber: string,
 *     email: string,
 *     branch: string,
 *     placementStatus: string,
 *     cgpa: number,
 *     activeApplications: number
 *   }>
 * }
 */
export const getAssignedStudents = async () => {
  return fetchClient('/api/counselor/students');
};

/**
 * Get detailed information about a specific student
 * @param {string} studentId - Student ID
 * @returns {Promise} Student details object
 *
 * Expected response:
 * {
 *   success: boolean,
 *   student: Object,
 *   applications: Array,
 *   profile: Object
 * }
 */
export const getStudentDetails = async (studentId) => {
  return fetchClient(`/api/counselor/students/${studentId}`);
};

/**
 * Get applications for a selected assigned student
 * @param {string} studentId - Student profile ID
 */
export const getCounselorStudentApplications = async (studentId) => {
  return fetchClient(`/api/counselor/students/${studentId}/applications`);
};

/**
 * Get round-wise results for selected student in a drive
 * @param {string} studentId - Student profile ID
 * @param {string} driveId - Drive ID
 */
export const getCounselorStudentRoundResults = async (studentId, driveId) => {
  return fetchClient(`/api/counselor/students/${studentId}/applications/drive/${driveId}/round-results`);
};

/**
 * Download selected student's profile document (counselor authorized)
 */
export const downloadCounselorStudentProfileDocument = async (studentId, documentId) => {
  return fetchClient(`/api/counselor/students/${studentId}/documents/${documentId}/download`, {
    method: 'GET',
  });
};

/**
 * Get analytics for assigned students
 * @returns {Promise} Analytics object
 *
 * Expected response:
 * {
 *   success: boolean,
 *   placementTrends: Array,
 *   topCompanies: Array,
 *   branchWiseStats: Array
 * }
 */
export const getCounselorAnalytics = async () => {
  return fetchClient('/api/counselor/analytics');
};

/**
 * Get counselor profile
 * @returns {Promise} Profile object
 */
export const getCounselorProfile = async () => {
  return fetchClient('/api/counselor/profile/me');
};

/**
 * Update student counseling notes
 * @param {string} studentId - Student ID
 * @param {string} notes - Counseling notes
 * @returns {Promise} Updated student object
 */
export const updateStudentNotes = async (studentId, notes) => {
  return fetchClient(`/api/counselor/students/${studentId}/notes`, {
    method: 'PUT',
    body: JSON.stringify({ notes }),
  });
};

/**
 * Schedule counseling session
 * @param {Object} sessionData - Session details
 * @returns {Promise} Created session object
 */
export const scheduleCounselingSession = async (sessionData) => {
  return fetchClient('/api/counselor/sessions', {
    method: 'POST',
    body: JSON.stringify(sessionData),
  });
};

/**
 * CALENDAR OPERATIONS
 */

/**
 * Get counselor's calendar events
 * @param {Object} params - Query parameters (start_date, end_date)
 * @returns {Promise} Object with events array
 */
export const getCounselorEvents = async (params = {}) => {
  const queryString = new URLSearchParams(
    Object.entries(params).filter(([_, v]) => v != null && v !== '')
  ).toString();

  const url = queryString
    ? `/api/counselor/calendar/events?${queryString}`
    : '/api/counselor/calendar/events';

  return fetchClient(url);
};

/**
 * Create a new counseling session/event
 * @param {Object} eventData - Event details (title, startTime, endTime, eventType, etc.)
 * @returns {Promise} Created event object
 */
export const createCounselorEvent = async (eventData) => {
  return fetchClient('/api/counselor/calendar/events', {
    method: 'POST',
    body: JSON.stringify(eventData),
  });
};

/**
 * Update a counseling session/event
 * @param {string} eventId - Event ID
 * @param {Object} eventData - Updated event data
 * @returns {Promise} Updated event object
 */
export const updateCounselorEvent = async (eventId, eventData) => {
  return fetchClient(`/api/counselor/calendar/events/${eventId}`, {
    method: 'PUT',
    body: JSON.stringify(eventData),
  });
};

/**
 * Delete a counseling session/event
 * @param {string} eventId - Event ID
 * @returns {Promise} Deletion confirmation
 */
export const deleteCounselorEvent = async (eventId) => {
  return fetchClient(`/api/counselor/calendar/events/${eventId}`, {
    method: 'DELETE',
  });
};

/**
 * Get assigned students for calendar
 * @returns {Promise} Object with students array for dropdown
 */
export const getCounselorCalendarStudents = async () => {
  return fetchClient('/api/counselor/calendar/students');
};

/**
 * Get counselor's availability for a specific date
 * @param {string} date - Date in ISO format
 * @returns {Promise} Object with free time slots
 */
export const getCounselorAvailability = async (date) => {
  return fetchClient(`/api/counselor/calendar/availability?date=${date}`);
};

/**
 * Get calendar statistics for counselor dashboard
 * @returns {Promise} Calendar stats object
 */
export const getCounselorCalendarStats = async () => {
  return fetchClient('/api/counselor/calendar/stats');
};

