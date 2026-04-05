/**
 * HOD Service
 *
 * Handles API calls for HOD (Head of Department) dashboard, students management, analytics, and calendar
 */

import { fetchClient } from './apiClient';

/**
 * Get HOD dashboard statistics
 * @returns {Promise} Dashboard stats object
 *
 * Expected response:
 * {
 *   success: boolean,
 *   myDepartment: {
 *     department: string,
 *     totalStudents: number,
 *     placedStudents: number,
 *     unplacedStudents: number,
 *     averagePackage: number,
 *     placementPercentage: number,
 *     highestPackage: number,
 *     lowestPackage: number
 *   },
 *   allDepartments: Array<DepartmentStats>,
 *   upcomingDrives: number
 * }
 */
export const getHODDashboard = async () => {
  return fetchClient('/api/hod/dashboard');
};

/**
 * Get all students in HOD's department
 * @param {Object} params - Query parameters
 * @param {string} params.search - Search by name or roll number
 * @param {string} params.status - Filter by placement status (active, placed, unplaced)
 * @param {string} params.batch - Filter by batch year
 * @returns {Promise} Object with students array
 *
 * Expected response:
 * {
 *   success: boolean,
 *   students: Array<{
 *     id: string,
 *     rollNumber: string,
 *     firstName: string,
 *     lastName: string,
 *     email: string,
 *     cgpa: number,
 *     batch: string,
 *     placementStatus: string,
 *     appliedDrives: number,
 *     counselor: {
 *       name: string,
 *       email: string,
 *       phone: string
 *     }
 *   }>,
 *   total: number
 * }
 */
export const getDepartmentStudents = async (params = {}) => {
  const queryString = new URLSearchParams(
    Object.entries(params).filter(([_, v]) => v != null && v !== '')
  ).toString();

  const url = queryString
    ? `/api/hod/students?${queryString}`
    : '/api/hod/students';

  return fetchClient(url);
};

/**
 * Get detailed information about a specific student
 * @param {string} studentId - Student ID
 * @returns {Promise} Student details object
 *
 * Expected response:
 * {
 *   success: boolean,
 *   student: {
 *     id: string,
 *     rollNumber: string,
 *     firstName: string,
 *     lastName: string,
 *     email: string,
 *     phone: string,
 *     cgpa: number,
 *     batch: string,
 *     branch: string,
 *     placementStatus: string,
 *     resume: string,
 *     skills: Array<string>,
 *     counselor: {
 *       id: string,
 *       name: string,
 *       email: string,
 *       phone: string,
 *       specialization: string
 *     }
 *   },
 *   applications: Array<{
 *     id: string,
 *     driveId: string,
 *     status: string,
 *     appliedDate: string
 *   }>
 * }
 */
export const getStudentDetails = async (studentId) => {
  return fetchClient(`/api/hod/students/${studentId}`);
};

/**
 * Get round-wise results for selected department student in a drive
 * @param {string} studentId - Student profile ID
 * @param {string} driveId - Drive ID
 */
export const getHODStudentRoundResults = async (studentId, driveId) => {
  return fetchClient(`/api/hod/students/${studentId}/applications/drive/${driveId}/round-results`);
};

/**
 * Download selected student's profile document (HOD authorized)
 */
export const downloadHODStudentProfileDocument = async (studentId, documentId) => {
  return fetchClient(`/api/hod/students/${studentId}/documents/${documentId}/download`, {
    method: 'GET',
  });
};

/**
 * Get analytics for HOD's department
 * @returns {Promise} Analytics object
 *
 * Expected response:
 * {
 *   success: boolean,
 *   placementTrends: Array,
 *   topCompanies: Array,
 *   salaryDistribution: Object,
 *   batchWiseStats: Array
 * }
 */
export const getHODAnalytics = async () => {
  return fetchClient('/api/hod/analytics');
};

/**
 * Export students data as CSV
 * @param {Object} filters - Filter criteria (same as getDepartmentStudents)
 * @returns {Promise<Blob>} CSV file blob
 */
export const exportStudentsData = async (filters = {}) => {
  const queryString = new URLSearchParams(
    Object.entries(filters).filter(([_, v]) => v != null && v !== '')
  ).toString();

  const url = queryString
    ? `/api/hod/students/export?${queryString}`
    : '/api/hod/students/export';

  const response = await fetchClient(url);
  return response; // Returns blob for download
};

/**
 * Get placement statistics for department
 * @returns {Promise} Placement stats object
 *
 * Expected response:
 * {
 *   success: boolean,
 *   totalOffers: number,
 *   averagePackage: number,
 *   highestPackage: number,
 *   lowestPackage: number,
 *   placementRate: number,
 *   topRecruiters: Array<{
 *     company: string,
 *     offers: number,
 *     avgPackage: number
 *   }>
 * }
 */
export const getDepartmentPlacementStats = async () => {
  return fetchClient('/api/hod/analytics/placement-stats');
};

/**
 * Get batch-wise comparison
 * @returns {Promise} Batch comparison data
 */
export const getBatchComparison = async () => {
  return fetchClient('/api/hod/analytics/batch-comparison');
};

/**
 * Get skill-wise placement trends
 * @returns {Promise} Skill trends data
 */
export const getSkillTrends = async () => {
  return fetchClient('/api/hod/analytics/skill-trends');
};

/**
 * CALENDAR OPERATIONS
 */

/**
 * Get HOD's department calendar events
 * @param {Object} params - Query parameters (start_date, end_date, event_type)
 * @returns {Promise} Object with events array
 */
export const getHODEvents = async (params = {}) => {
  const queryString = new URLSearchParams(
    Object.entries(params).filter(([_, v]) => v != null && v !== '')
  ).toString();

  const url = queryString
    ? `/api/hod/calendar/events?${queryString}`
    : '/api/hod/calendar/events';

  return fetchClient(url);
};

/**
 * Create a new department event
 * @param {Object} eventData - Event details (title, startTime, endTime, eventType, etc.)
 * @returns {Promise} Created event object
 */
export const createHODEvent = async (eventData) => {
  return fetchClient('/api/hod/calendar/events', {
    method: 'POST',
    body: JSON.stringify(eventData),
  });
};

/**
 * Update a department event
 * @param {string} eventId - Event ID
 * @param {Object} eventData - Updated event data
 * @returns {Promise} Updated event object
 */
export const updateHODEvent = async (eventId, eventData) => {
  return fetchClient(`/api/hod/calendar/events/${eventId}`, {
    method: 'PUT',
    body: JSON.stringify(eventData),
  });
};

/**
 * Delete a department event
 * @param {string} eventId - Event ID
 * @returns {Promise} Deletion confirmation
 */
export const deleteHODEvent = async (eventId) => {
  return fetchClient(`/api/hod/calendar/events/${eventId}`, {
    method: 'DELETE',
  });
};

/**
 * Get all active drives with their schedules
 * @returns {Promise} Object with drives and associated events
 */
export const getHODDrivesWithSchedules = async () => {
  return fetchClient('/api/hod/calendar/drives-with-schedules');
};

/**
 * Get upcoming deadlines for the next N days
 * @param {number} days - Number of days to look ahead
 * @returns {Promise} Object with upcoming deadlines array
 */
export const getHODUpcomingDeadlines = async (days = 30) => {
  return fetchClient(`/api/hod/calendar/deadlines?days=${days}`);
};

/**
 * Get calendar statistics for HOD dashboard
 * @returns {Promise} Calendar stats object
 */
export const getHODCalendarStats = async () => {
  return fetchClient('/api/hod/calendar/stats');
};

