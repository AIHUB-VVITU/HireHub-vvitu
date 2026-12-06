/**
 * Director Dashboard Service
 * 
 * Handles API calls for CDC Director dashboard statistics and analytics
 */

import { fetchClient } from './apiClient';

/**
 * Get director dashboard overview statistics
 * @returns {Promise} Dashboard stats object with comprehensive metrics
 * 
 * Expected response:
 * {
 *   totalNotifications: number,
 *   activeNotifications: number,
 *   closedNotifications: number,
 *   draftNotifications: number,
 *   totalApplications: number,
 *   pendingApplications: number,
 *   shortlistedApplications: number,
 *   selectedApplications: number,
 *   totalStudents: number,
 *   placedStudents: number,
 *   activeStudents: number,
 *   totalStaff: number,
 *   activeStaff: number,
 *   placementRate: number
 * }
 */
export const getDirectorDashboardStats = async () => {
  return fetchClient('/api/director/dashboard/stats');
};

/**
 * Get recent notifications
 * @param {number} limit - Number of recent notifications to fetch
 * @returns {Promise} Array of recent notifications
 */
export const getDirectorRecentNotifications = async (limit = 5) => {
  return fetchClient(`/api/director/dashboard/recent-notifications?limit=${limit}`);
};

/**
 * Get upcoming deadlines
 * @param {number} limit - Number of upcoming deadlines
 * @returns {Promise} Array of notifications with upcoming deadlines
 */
export const getDirectorUpcomingDeadlines = async (limit = 5) => {
  return fetchClient(`/api/director/dashboard/upcoming-deadlines?limit=${limit}`);
};

/**
 * Get recent activity across the platform
 * @param {number} limit - Number of activities to fetch
 * @returns {Promise} Array of recent activities
 */
export const getDirectorRecentActivity = async (limit = 10) => {
  return fetchClient(`/api/director/dashboard/recent-activity?limit=${limit}`);
};

/**
 * Get recent applications with details
 * @param {number} limit - Number of applications to fetch
 * @returns {Promise} Array of recent applications
 */
export const getDirectorRecentApplications = async (limit = 10) => {
  return fetchClient(`/api/director/dashboard/recent-applications?limit=${limit}`);
};

/**
 * Get complete dashboard overview (combines multiple endpoints)
 * @returns {Promise} Object with all dashboard data
 */
export const getDirectorDashboardOverview = async () => {
  return fetchClient('/api/director/dashboard/overview');
};

/**
 * Get director analytics overview
 * @returns {Promise} Analytics payload for director statistics dashboard
 */
export const getDirectorAnalyticsOverview = async () => {
  return fetchClient('/api/director/dashboard/analytics-overview');
};

/**
 * Get all students with placement status
 * @returns {Promise} Array of students with placement details
 */
export const getDirectorStudents = async () => {
  return fetchClient('/api/director/dashboard/students');
};

/**
 * Get all CDC staff members
 * @returns {Promise} Array of staff members with details
 */
export const getDirectorStaff = async () => {
  return fetchClient('/api/director/dashboard/staff');
};

/**
 * Get director profile
 * @returns {Promise} Profile object
 */
export const getDirectorProfile = async () => {
  return fetchClient('/api/director/auth/me');
};

/**
 * Get pending drive approvals
 * @returns {Promise} Array of drives pending approval
 */
export const getPendingApprovals = async () => {
  return fetchClient('/api/cdc/notifications/pending-approvals');
};

/**
 * Get approved drive decisions (version history — cumulative)
 */
export const getApprovedDrives = async () => {
  return fetchClient('/api/cdc/notifications/approval-decisions?action=approve');
};

/**
 * Get rejected drive decisions (version history — cumulative)
 */
export const getRejectedDrives = async () => {
  return fetchClient('/api/cdc/notifications/approval-decisions?action=reject');
};

/**
 * Get submission history (every time CDC sent a drive for approval — cumulative)
 */
export const getSubmittedDrives = async () => {
  return fetchClient('/api/cdc/notifications/approval-decisions?action=submit');
};

/**
 * Approve a drive
 * @param {string} driveId - Drive/notification ID
 * @returns {Promise} Updated drive object
 */
export const approveDrive = async (driveId) => {
  return fetchClient(`/api/cdc/notifications/${driveId}/approval`, {
    method: 'POST',
    body: JSON.stringify({ action: 'approve' }),
  });
};

/**
 * Reject a drive with reason
 * @param {string} driveId - Drive/notification ID
 * @param {string} reason - Rejection reason
 * @returns {Promise} Updated drive object
 */
export const rejectDrive = async (driveId, reason) => {
  return fetchClient(`/api/cdc/notifications/${driveId}/approval`, {
    method: 'POST',
    body: JSON.stringify({ action: 'reject', reason }),
  });
};
