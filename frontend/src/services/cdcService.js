/**
 * CDC Service
 *
 * SSOT note (D9): Product entity is a **Drive**. The HTTP surface used by CDS
 * members is `/api/cdc/notifications` (legacy "job notification" alias).
 * Prefer jobNotificationService for new UI; these helpers stay for exports/dashboards.
 */

import { fetchClient } from './apiClient';

const NOTIFICATIONS_BASE = '/api/cdc/notifications';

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
 * Get all placement drives (SSOT: notifications API)
 * @param {Object} params - Query parameters
 * @param {string} params.status - Filter by status (active, completed, draft)
 * @param {string} params.search - Search by company name
 * @returns {Promise} Object with drives/notifications array
 */
export const getDrives = async (params = {}) => {
  const queryString = new URLSearchParams(
    Object.entries(params).filter(([_, v]) => v != null && v !== '')
  ).toString();

  const url = queryString ? `${NOTIFICATIONS_BASE}?${queryString}` : NOTIFICATIONS_BASE;
  const res = await fetchClient(url);
  const list = res?.data?.notifications || res?.notifications || res?.data || [];
  const drives = Array.isArray(list) ? list : [];
  return { ...res, drives, data: { ...(res?.data || {}), notifications: drives, drives } };
};

/**
 * Get drive details by ID
 * @param {string} driveId - Drive ID
 * @returns {Promise} Drive details
 */
export const getDriveDetails = async (driveId) => {
  return fetchClient(`${NOTIFICATIONS_BASE}/${driveId}`);
};

/**
 * Create a new placement drive
 * @param {Object} driveData - Drive information
 * @returns {Promise} Created drive object
 */
export const createDrive = async (driveData) => {
  return fetchClient(`${NOTIFICATIONS_BASE}?submit_for_approval=true`, {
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
  return fetchClient(`${NOTIFICATIONS_BASE}/${driveId}`, {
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
  return fetchClient(`${NOTIFICATIONS_BASE}/${driveId}`, {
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
    ? `${NOTIFICATIONS_BASE}/${driveId}/applicants?${queryString}`
    : `${NOTIFICATIONS_BASE}/${driveId}/applicants`;

  return fetchClient(url);
};

/**
 * Update application status
 * Prefer drive-scoped jobNotificationService when you have notificationId.
 * This legacy helper routes to the shared student applications pipeline (R1).
 * @param {string} applicationId - Application ID
 * @param {string} status - New status (pending, shortlisted, selected, rejected)
 * @param {string} remarks - Optional remarks
 * @returns {Promise} Updated application object
 */
export const updateApplicationStatus = async (applicationId, status, remarks = '') => {
  return fetchClient(`/api/student/applications/${applicationId}/status`, {
    method: 'POST',
    body: JSON.stringify({ status, remarks }),
  });
};

/**
 * Bulk update application statuses (legacy). Prefer jobNotificationService.bulkUpdateApplicants.
 * Processes sequentially via the shared status pipeline.
 * @param {Array<string>} applicationIds - Array of application IDs
 * @param {string} status - New status
 * @returns {Promise} Bulk update result
 */
export const bulkUpdateApplicationStatus = async (applicationIds, status) => {
  const results = [];
  for (const applicationId of applicationIds || []) {
    // Sequential to avoid notification stampede / rate issues
    // eslint-disable-next-line no-await-in-loop
    results.push(await updateApplicationStatus(applicationId, status));
  }
  return { success: true, updatedCount: results.length, results };
};

/**
 * Get eligible students for a drive
 * @param {string} driveId - Drive ID
 * @returns {Promise} Eligible students array
 */
export const getEligibleStudents = async (driveId) => {
  // Prefer student module eligible list (same drive collection)
  return fetchClient(`/api/student/drives/${driveId}/eligible-students`);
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
  // SSOT applicants list (CSV export can be done client-side from this payload)
  return fetchClient(`${NOTIFICATIONS_BASE}/${driveId}/applicants`);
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
