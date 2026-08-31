/**
 * Drive / Job Notification Service
 *
 * SSOT product term: **Drive**. API path remains `/api/cdc/notifications` (legacy alias).
 * Handles create/list/update/applicant APIs for placement drives.
 */

import { fetchClient } from './apiClient';

/**
 * Get all job notifications
 * @param {Object} params - Query parameters (status, search, page, limit)
 * @returns {Promise} List of job notifications
 */
export const getAllNotifications = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const endpoint = queryString 
    ? `/api/cdc/notifications?${queryString}` 
    : '/api/cdc/notifications';
  return fetchClient(endpoint);
};

/**
 * Get single job notification by ID
 * @param {number|string} id - Notification ID
 * @returns {Promise} Job notification details
 */
export const getNotificationById = async (id) => {
  return fetchClient(`/api/cdc/notifications/${id}`);
};

/**
 * Create new job notification
 * @param {Object} notificationData - Notification data
 * @param {Object} options - Options (submitForApproval: boolean)
 * @returns {Promise} Created notification
 */
export const createNotification = async (notificationData, options = {}) => {
  const { submitForApproval = false } = options;
  const queryString = submitForApproval ? '?submit_for_approval=true' : '';
  return fetchClient(`/api/cdc/notifications${queryString}`, {
    method: 'POST',
    body: JSON.stringify(notificationData),
  });
};

/**
 * Update existing job notification
 * @param {number|string} id - Notification ID
 * @param {Object} notificationData - Updated data
 * @returns {Promise} Updated notification
 */
export const updateNotification = async (id, notificationData) => {
  return fetchClient(`/api/cdc/notifications/${id}`, {
    method: 'PUT',
    body: JSON.stringify(notificationData),
  });
};

/**
 * Delete job notification
 * @param {number|string} id - Notification ID
 * @returns {Promise} Success message
 */
export const deleteNotification = async (id) => {
  return fetchClient(`/api/cdc/notifications/${id}`, {
    method: 'DELETE',
  });
};

/**
 * Get active notifications only
 * @returns {Promise} List of active notifications
 */
export const getActiveNotifications = async () => {
  return fetchClient('/api/cdc/notifications?status=Active');
};

/**
 * Get closed notifications only
 * @returns {Promise} List of closed notifications
 */
export const getClosedNotifications = async () => {
  return fetchClient('/api/cdc/notifications?status=Closed');
};

/**
 * Change notification status
 * @param {number|string} id - Notification ID
 * @param {string} status - New status
 * @param {Object} extraData - Extra fields to include in request body
 * @returns {Promise} Updated notification
 */
export const changeNotificationStatus = async (id, status, extraData = {}) => {
  return fetchClient(`/api/cdc/notifications/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, ...extraData }),
  });
};

/**
 * Add update/announcement to notification
 * @param {number|string} notificationId - Notification ID
 * @param {Object} updateData - Update details (title, description, type)
 * @returns {Promise} Updated notification with new update
 */
export const addNotificationUpdate = async (notificationId, updateData) => {
  return fetchClient(`/api/cdc/notifications/${notificationId}/updates`, {
    method: 'POST',
    body: JSON.stringify(updateData),
  });
};

/**
 * Get all updates for a notification
 * @param {number|string} notificationId - Notification ID
 * @returns {Promise} List of updates
 */
export const getNotificationUpdates = async (notificationId) => {
  return fetchClient(`/api/cdc/notifications/${notificationId}/updates`);
};

/**
 * Send notification to students
 * @param {number|string} notificationId - Notification ID
 * @param {Object} messageData - Message details (title, content, recipientType)
 * @returns {Promise} Success message
 */
export const sendNotificationToStudents = async (notificationId, messageData) => {
  return fetchClient(`/api/cdc/notifications/${notificationId}/send`, {
    method: 'POST',
    body: JSON.stringify(messageData),
  });
};

/**
 * Get applicants for a notification
 * @param {number|string} notificationId - Notification ID
 * @param {Object} params - Query parameters (status, search)
 * @returns {Promise} List of applicants
 */
export const getNotificationApplicants = async (notificationId, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const endpoint = queryString
    ? `/api/cdc/notifications/${notificationId}/applicants?${queryString}`
    : `/api/cdc/notifications/${notificationId}/applicants`;
  return fetchClient(endpoint);
};

/**
 * Get notification statistics
 * @param {number|string} notificationId - Notification ID
 * @returns {Promise} Statistics (totalEligible, totalApplied, pendingApplications)
 */
export const getNotificationStats = async (notificationId) => {
  return fetchClient(`/api/cdc/notifications/${notificationId}/stats`);
};

/**
 * Update applicant status
 * @param {number|string} notificationId - Notification ID
 * @param {number|string} applicantId - Applicant ID
 * @param {Object} statusData - Status update (status, remarks)
 * @returns {Promise} Updated applicant
 */
export const updateApplicantStatus = async (notificationId, applicantId, statusData) => {
  return fetchClient(
    `/api/cdc/notifications/${notificationId}/applicants/${applicantId}`,
    {
      method: 'PATCH',
      body: JSON.stringify(statusData),
    }
  );
};

/**
 * Bulk update applicant statuses
 * @param {number|string} notificationId - Notification ID
 * @param {Object} bulkData - Bulk update data (applicantIds, status)
 * @returns {Promise} Success message
 */
export const bulkUpdateApplicants = async (notificationId, bulkData) => {
  return fetchClient(`/api/cdc/notifications/${notificationId}/applicants/bulk-update`, {
    method: 'POST',
    body: JSON.stringify(bulkData),
  });
};

export const getExternalFunnel = async (notificationId) => {
  return fetchClient(`/api/cdc/notifications/${notificationId}/external-funnel`);
};

export const importExternalCompanyList = async (notificationId, payload) => {
  return fetchClient(`/api/cdc/notifications/${notificationId}/external-import`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};

export const sendExternalReminders = async (notificationId, payload = {}) => {
  return fetchClient(`/api/cdc/notifications/${notificationId}/external-reminders`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};

export const setExternalManualStatus = async (notificationId, payload) => {
  return fetchClient(`/api/cdc/notifications/${notificationId}/external-manual-status`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};

export const createEmployerUploadToken = async (notificationId, rotate = false) => {
  const q = rotate ? '?rotate=true' : '';
  return fetchClient(`/api/cdc/notifications/${notificationId}/external-employer-token${q}`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
};

export const createAtsWebhookSecret = async (notificationId, rotate = false) => {
  const q = rotate ? '?rotate=true' : '';
  return fetchClient(`/api/cdc/notifications/${notificationId}/external-ats-secret${q}`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
};

export const exportExternalTracking = async (notificationId) => {
  return fetchClient(`/api/cdc/notifications/${notificationId}/external-export`);
};

export default {
  getAllNotifications,
  getNotificationById,
  createNotification,
  updateNotification,
  deleteNotification,
  getActiveNotifications,
  getClosedNotifications,
  changeNotificationStatus,
  addNotificationUpdate,
  getNotificationUpdates,
  sendNotificationToStudents,
  getNotificationApplicants,
  getNotificationStats,
  updateApplicantStatus,
  bulkUpdateApplicants,
  getExternalFunnel,
  importExternalCompanyList,
  sendExternalReminders,
  setExternalManualStatus,
  createEmployerUploadToken,
  createAtsWebhookSecret,
  exportExternalTracking,
};
