/**
 * CDC Service
 *
 * Handles API calls for CDC (Career Development Cell) member dashboard, drive management, and applications
 */

import { fetchClient } from './apiClient';

/**
 * Get CDC dashboard statistics
 * @returns {Promise} Dashboard stats object
 *
 * Expected response:
 * {
 *   success: boolean,
 *   stats: {
 *     totalDrives: number,
 *     activeDrives: number,
 *     totalApplications: number,
 *     pendingReviews: number,
 *     placedStudents: number,
 *     upcomingInterviews: number
 *   },
 *   recentActivities: Array<Activity>,
 *   urgentTasks: Array<Task>
 * }
 */
export const getCDCDashboard = async () => {
  return fetchClient('/api/cdc/dashboard');
};

/**
 * Get all placement drives
 * @param {Object} params - Query parameters
 * @param {string} params.status - Filter by status (active, completed, draft)
 * @param {string} params.search - Search by company name
 * @returns {Promise} Object with drives array
 */
export const getDrives = async (params = {}) => {
  const queryString = new URLSearchParams(
    Object.entries(params).filter(([_, v]) => v != null && v !== '')
  ).toString();

  const url = queryString ? `/api/cdc/drives?${queryString}` : '/api/cdc/drives';

  return fetchClient(url);
};

/**
 * Get drive details by ID
 * @param {string} driveId - Drive ID
 * @returns {Promise} Drive details
 */
export const getDriveDetails = async (driveId) => {
  return fetchClient(`/api/cdc/drives/${driveId}`);
};

/**
 * Create a new placement drive
 * @param {Object} driveData - Drive information
 * @returns {Promise} Created drive object
 */
export const createDrive = async (driveData) => {
  return fetchClient('/api/cdc/drives', {
    method: 'POST',
    body: JSON.stringify(driveData),
  });
};

/**
 * Update an existing drive
 * @param {string} driveId - Drive ID
 * @param {Object} driveData - Updated drive information
 * @returns {Promise} Updated drive object
 */
export const updateDrive = async (driveId, driveData) => {
  return fetchClient(`/api/cdc/drives/${driveId}`, {
    method: 'PUT',
    body: JSON.stringify(driveData),
  });
};

/**
 * Delete a drive
 * @param {string} driveId - Drive ID
 * @returns {Promise} Success response
 */
export const deleteDrive = async (driveId) => {
  return fetchClient(`/api/cdc/drives/${driveId}`, {
    method: 'DELETE',
  });
};

/**
 * Get CDC member profile
 * @returns {Promise} Profile object
 */
export const getCDCProfile = async () => {
  return fetchClient('/api/cdc/profile/me');
};

/**
 * Get applications for a specific drive
 * @param {string} driveId - Drive ID
 * @param {Object} params - Query parameters
 * @returns {Promise} Applications array
 */
export const getDriveApplications = async (driveId, params = {}) => {
  const queryString = new URLSearchParams(
    Object.entries(params).filter(([_, v]) => v != null && v !== '')
  ).toString();

  const url = queryString
    ? `/api/cdc/drives/${driveId}/applications?${queryString}`
    : `/api/cdc/drives/${driveId}/applications`;

  return fetchClient(url);
};

/**
 * Update application status
 * @param {string} applicationId - Application ID
 * @param {string} status - New status (pending, shortlisted, selected, rejected)
 * @param {string} remarks - Optional remarks
 * @returns {Promise} Updated application object
 */
export const updateApplicationStatus = async (applicationId, status, remarks = '') => {
  return fetchClient(`/api/cdc/applications/${applicationId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status, remarks }),
  });
};

/**
 * Bulk update application statuses
 * @param {Array<string>} applicationIds - Array of application IDs
 * @param {string} status - New status
 * @returns {Promise} Bulk update result
 */
export const bulkUpdateApplicationStatus = async (applicationIds, status) => {
  return fetchClient('/api/cdc/applications/bulk-update', {
    method: 'POST',
    body: JSON.stringify({ applicationIds, status }),
  });
};

/**
 * Get eligible students for a drive
 * @param {string} driveId - Drive ID
 * @returns {Promise} Eligible students array
 */
export const getEligibleStudents = async (driveId) => {
  return fetchClient(`/api/cdc/drives/${driveId}/eligible-students`);
};

/**
 * Get CDC notifications
 * @returns {Promise} Notifications array
 */
export const getCDCNotifications = async () => {
  return fetchClient('/api/cdc/notifications');
};

/**
 * Mark notification as read
 * @param {string} notificationId - Notification ID
 * @returns {Promise} Success response
 */
export const markNotificationRead = async (notificationId) => {
  return fetchClient(`/api/cdc/notifications/${notificationId}/read`, {
    method: 'PUT',
  });
};

/**
 * Get placement analytics
 * @returns {Promise} Analytics data
 */
export const getCDCAnalytics = async () => {
  return fetchClient('/api/cdc/analytics');
};

/**
 * Export drive applications as CSV
 * @param {string} driveId - Drive ID
 * @returns {Promise<Blob>} CSV file blob
 */
export const exportDriveApplications = async (driveId) => {
  return fetchClient(`/api/cdc/drives/${driveId}/export`);
};

/**
 * Send notification to students
 * @param {Object} notificationData - Notification details
 * @returns {Promise} Success response
 */
export const sendNotification = async (notificationData) => {
  return fetchClient('/api/cdc/notifications/send', {
    method: 'POST',
    body: JSON.stringify(notificationData),
  });
};

/**
 * Get student profile details (for CDC review)
 * @param {string} studentId - Student ID
 * @returns {Promise} Student profile
 */
export const getStudentProfile = async (studentId) => {
  return fetchClient(`/api/cdc/students/${studentId}`);
};

/**
 * Get all students with filters
 * @param {Object} params - Filter parameters
 * @returns {Promise} Students array
 */
export const getStudents = async (params = {}) => {
  const queryString = new URLSearchParams(
    Object.entries(params).filter(([_, v]) => v != null && v !== '')
  ).toString();

  const url = queryString
    ? `/api/cdc/students?${queryString}`
    : '/api/cdc/students';

  return fetchClient(url);
};


/**
 * Get placement team members (CDC members and directors) for dropdowns
 * @returns {Promise} { success: boolean, members: Array }
 */
export const getPlacementTeamMembers = async () => {
  return fetchClient('/api/cdc/auth/members');
};
