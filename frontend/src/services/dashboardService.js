/**
 * Dashboard Service
 * 
 * Handles API calls for dashboard statistics and analytics
 */

import { fetchClient } from './apiClient';

/**
 * Get dashboard overview statistics
 * @returns {Promise} Dashboard stats object
 * 
 * Expected response:
 * {
 *   totalNotifications: number,
 *   activeNotifications: number,
 *   closedNotifications: number,
 *   totalApplications: number,
 *   pendingApplications: number,
 *   shortlistedApplications: number,
 *   selectedApplications: number,
 *   rejectedApplications: number,
 *   totalStudents: number,
 *   eligibleStudents: number,
 *   placedStudents: number
 * }
 */
export const getDashboardStats = async () => {
  return fetchClient('/api/cdc/dashboard/stats');
};

/**
 * Get recent notifications
 * @param {number} limit - Number of recent notifications to fetch
 * @returns {Promise} Array of recent notifications
 */
export const getRecentNotifications = async (limit = 5) => {
  return fetchClient(`/api/cdc/dashboard/recent-notifications?limit=${limit}`);
};

/**
 * Get upcoming deadlines
 * @param {number} limit - Number of upcoming deadlines
 * @returns {Promise} Array of notifications with upcoming deadlines
 */
export const getUpcomingDeadlines = async (limit = 5) => {
  return fetchClient(`/api/cdc/dashboard/upcoming-deadlines?limit=${limit}`);
};

/**
 * Get recent activity/updates
 * @param {number} limit - Number of recent activities
 * @returns {Promise} Array of recent activities
 * 
 * Expected response item:
 * {
 *   id: number,
 *   title: string,
 *   description: string,
 *   type: string (announcement/deadline_change/status_change/etc),
 *   postedBy: string,
 *   timestamp: string (ISO date),
 *   notificationId: number,
 *   jobRole: string,
 *   company: string
 * }
 */
export const getRecentActivity = async (limit = 10) => {
  return fetchClient(`/api/cdc/dashboard/recent-activity?limit=${limit}`);
};

/**
 * Get recent applications
 * @param {number} limit - Number of recent applications
 * @returns {Promise} Array of recent applications
 * 
 * Expected response item:
 * {
 *   id: number,
 *   studentName: string,
 *   rollNo: string,
 *   studentId: number,
 *   jobRole: string,
 *   company: string,
 *   notificationId: number,
 *   appliedDate: string (ISO date),
 *   status: string (pending/shortlisted/selected/rejected)
 * }
 */
export const getRecentApplications = async (limit = 10) => {
  return fetchClient(`/api/cdc/dashboard/recent-applications?limit=${limit}`);
};

/**
 * Get placement statistics by company
 * @returns {Promise} Array of company-wise statistics
 */
export const getCompanyStats = async () => {
  return fetchClient('/api/cdc/dashboard/company-stats');
};

/**
 * Get placement trends data
 * @param {string} period - Time period (week/month/year)
 * @returns {Promise} Trends data for charts
 */
export const getPlacementTrends = async (period = 'month') => {
  return fetchClient(`/api/cdc/dashboard/trends?period=${period}`);
};

/**
 * Get student eligibility statistics
 * @returns {Promise} Student eligibility breakdown
 */
export const getEligibilityStats = async () => {
  return fetchClient('/api/cdc/dashboard/eligibility-stats');
};

/**
 * Get CDC analytics overview
 * @returns {Promise} Analytics overview for CDC member
 */
export const getCDCAnalyticsOverview = async () => {
  return fetchClient('/api/cdc/dashboard/analytics-overview');
};

export default {
  getDashboardStats,
  getRecentNotifications,
  getUpcomingDeadlines,
  getRecentActivity,
  getRecentApplications,
  getCompanyStats,
  getPlacementTrends,
  getEligibilityStats,
  getCDCAnalyticsOverview,
};
