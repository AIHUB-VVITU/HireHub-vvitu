/**
 * Job Notification Service
 * 
 * Handles all API calls related to job notifications/placement drives
 */

import api from './api';

/**
 * Get all job notifications
 * @param {Object} params - Query parameters (status, search, page, limit)
 * @returns {Promise} List of job notifications
 */
export const getAllNotifications = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const endpoint = queryString 
    ? `/cdc/notifications?${queryString}` 
    : '/cdc/notifications';
  return api.get(endpoint);
};

/**
 * Get single job notification by ID
 * @param {number|string} id - Notification ID
 * @returns {Promise} Job notification details
 */
export const getNotificationById = async (id) => {
  return api.get(`/cdc/notifications/${id}`);
};

/**
 * Create new job notification
 * @param {Object} notificationData - Notification data
 * @returns {Promise} Created notification
 */
export const createNotification = async (notificationData) => {
  return api.post('/cdc/notifications', notificationData);
};

/**
 * Update existing job notification
 * @param {number|string} id - Notification ID
 * @param {Object} notificationData - Updated data
 * @returns {Promise} Updated notification
 */
export const updateNotification = async (id, notificationData) => {
  return api.put(`/cdc/notifications/${id}`, notificationData);
};

/**
 * Delete job notification
 * @param {number|string} id - Notification ID
 * @returns {Promise} Success message
 */
export const deleteNotification = async (id) => {
  return api.delete(`/cdc/notifications/${id}`);
};

/**
 * Get active notifications only
 * @returns {Promise} List of active notifications
 */
export const getActiveNotifications = async () => {
  return api.get('/cdc/notifications?status=Active');
};

/**
 * Get closed notifications only
 * @returns {Promise} List of closed notifications
 */
export const getClosedNotifications = async () => {
  return api.get('/cdc/notifications?status=Closed');
};

/**
 * Change notification status
 * @param {number|string} id - Notification ID
 * @param {string} status - New status (Active/Closed)
 * @returns {Promise} Updated notification
 */
export const changeNotificationStatus = async (id, status) => {
  return api.patch(`/cdc/notifications/${id}/status`, { status });
};

/**
 * Add update/announcement to notification
 * @param {number|string} notificationId - Notification ID
 * @param {Object} updateData - Update details (title, description, type)
 * @returns {Promise} Updated notification with new update
 */
export const addNotificationUpdate = async (notificationId, updateData) => {
  return api.post(`/cdc/notifications/${notificationId}/updates`, updateData);
};

/**
 * Get all updates for a notification
 * @param {number|string} notificationId - Notification ID
 * @returns {Promise} List of updates
 */
export const getNotificationUpdates = async (notificationId) => {
  return api.get(`/cdc/notifications/${notificationId}/updates`);
};

/**
 * Send notification to students
 * @param {number|string} notificationId - Notification ID
 * @param {Object} messageData - Message details (title, content, recipientType)
 * @returns {Promise} Success message
 */
export const sendNotificationToStudents = async (notificationId, messageData) => {
  return api.post(`/cdc/notifications/${notificationId}/send`, messageData);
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
    ? `/cdc/notifications/${notificationId}/applicants?${queryString}`
    : `/cdc/notifications/${notificationId}/applicants`;
  return api.get(endpoint);
};

/**
 * Update applicant status
 * @param {number|string} notificationId - Notification ID
 * @param {number|string} applicantId - Applicant ID
 * @param {Object} statusData - Status update (status, remarks)
 * @returns {Promise} Updated applicant
 */
export const updateApplicantStatus = async (notificationId, applicantId, statusData) => {
  return api.patch(
    `/cdc/notifications/${notificationId}/applicants/${applicantId}`,
    statusData
  );
};

/**
 * Bulk update applicant statuses
 * @param {number|string} notificationId - Notification ID
 * @param {Object} bulkData - Bulk update data (applicantIds, status)
 * @returns {Promise} Success message
 */
export const bulkUpdateApplicants = async (notificationId, bulkData) => {
  return api.post(`/cdc/notifications/${notificationId}/applicants/bulk-update`, bulkData);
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
  updateApplicantStatus,
  bulkUpdateApplicants,
};
