/**
 * Parent Service
 * Centralized API service for parent module
 * Handles all parent-related API calls including calendar
 */

import { fetchClient } from './apiClient';

const BASE_URL = '/api/parent';

/**
 * Get Parent Dashboard Data
 * Returns child's placement info, statistics, and recent activities
 */
export const getParentDashboard = async () => {
  return fetchClient(`${BASE_URL}/dashboard`, {
    method: 'GET',
  });
};

/**
 * Get Child Profile Details
 * Returns complete profile information including academic details, skills, and application history
 */
export const getChildProfile = async () => {
  return fetchClient(`${BASE_URL}/child-profile`, {
    method: 'GET',
  });
};

/**
 * Download child's profile document (parent read-only context)
 */
export const downloadChildProfileDocument = async (documentId) => {
  return fetchClient(`${BASE_URL}/child-profile/documents/${documentId}/download`, {
    method: 'GET',
  });
};

/**
 * Get Child's Applications
 * @param {string} status - Optional filter: 'pending', 'shortlisted', 'selected', 'rejected'
 * @returns List of applications with company and drive details
 */
export const getChildApplications = async (status = null) => {
  const url = status
    ? `${BASE_URL}/applications?status=${status}`
    : `${BASE_URL}/applications`;
  return fetchClient(url, {
    method: 'GET',
  });
};

/**
 * Get Application Details
 * @param {string} applicationId - Application ID
 * @returns Detailed information about specific application
 */
export const getApplicationDetails = async (applicationId) => {
  return fetchClient(`${BASE_URL}/applications/${applicationId}`, {
    method: 'GET',
  });
};

/**
 * Get round-wise results for a drive (parent child context)
 */
export const getChildApplicationRoundResults = async (driveId) => {
  return fetchClient(`${BASE_URL}/applications/drive/${driveId}/round-results`, {
    method: 'GET',
  });
};

/**
 * Get College Analytics
 * Returns department-wise statistics, package distribution, and top recruiters
 */
export const getCollegeAnalytics = async () => {
  return fetchClient(`${BASE_URL}/analytics`, {
    method: 'GET',
  });
};

/**
 * Get Placement Drives
 * @param {string} status - 'active', 'upcoming', or 'closed'
 * @returns List of drives with child's eligibility and application status
 */
export const getPlacementDrives = async (status = 'active') => {
  return fetchClient(`${BASE_URL}/drives?status=${status}`, {
    method: 'GET',
  });
};

/**
 * CALENDAR OPERATIONS
 */

/**
 * Get calendar events related to parent's child
 * @param {Object} params - Query parameters (start_date, end_date)
 * @returns {Promise} Object with events array
 */
export const getParentCalendarEvents = async (params = {}) => {
  const queryString = new URLSearchParams(
    Object.entries(params).filter(([_, v]) => v != null && v !== '')
  ).toString();

  const url = queryString
    ? `${BASE_URL}/calendar/events?${queryString}`
    : `${BASE_URL}/calendar/events`;

  return fetchClient(url);
};

/**
 * Get upcoming events for child
 * @param {number} days - Number of days to look ahead (default: 30)
 * @returns {Promise} Object with upcoming events array
 */
export const getParentUpcomingEvents = async (days = 30) => {
  return fetchClient(`${BASE_URL}/calendar/upcoming?days=${days}`);
};

/**
 * Get calendar statistics for parent dashboard
 * @returns {Promise} Calendar stats object
 */
export const getParentCalendarStats = async () => {
  return fetchClient(`${BASE_URL}/calendar/stats`);
};

/**
 * NOTIFICATIONS
 */

/**
 * Get notifications for parent about child's placement activities
 */
export const getParentNotifications = async (limit = 50, skip = 0) => {
  return fetchClient(`${BASE_URL}/notifications?limit=${limit}&skip=${skip}`);
};

/**
 * Mark notification as read
 */
export const markNotificationAsRead = async (notificationId) => {
  return fetchClient(`${BASE_URL}/notifications/${notificationId}/read`, {
    method: 'PUT',
  });
};

/**
 * Delete notification
 */
export const deleteNotification = async (notificationId) => {
  return fetchClient(`${BASE_URL}/notifications/${notificationId}`, {
    method: 'DELETE',
  });
};

/**
 * Mark all notifications as read
 */
export const markAllNotificationsRead = async () => {
  return fetchClient(`${BASE_URL}/notifications/mark-all-read`, {
    method: 'POST',
  });
};

/**
 * COUNSELOR
 */

/**
 * Get counselor assigned to child
 */
export const getChildCounselor = async () => {
  return fetchClient(`${BASE_URL}/counselor`);
};

export default {
  getParentDashboard,
  getChildProfile,
  downloadChildProfileDocument,
  getChildApplications,
  getApplicationDetails,
  getChildApplicationRoundResults,
  getCollegeAnalytics,
  getPlacementDrives,
  getParentCalendarEvents,
  getParentUpcomingEvents,
  getParentCalendarStats,
  getParentNotifications,
  markNotificationAsRead,
  deleteNotification,
  markAllNotificationsRead,
  getChildCounselor
};

