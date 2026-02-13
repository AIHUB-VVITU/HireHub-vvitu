// services/dashboardService.js

import { fetchClient } from './apiClient';

/**
 * Get dashboard statistics (total notifications, active, closed, applications)
 */
export const getDashboardStats = async () => {
    return fetchClient('/api/cdc/dashboard/stats');
};

/**
 * Get recent notifications for the dashboard
 * @param {number} limit - Number of recent notifications to fetch
 */
export const getRecentNotifications = async (limit = 3) => {
    return fetchClient(`/api/cdc/dashboard/recent-notifications?limit=${limit}`);
};

/**
 * Get upcoming deadlines
 * @param {number} limit - Number of upcoming deadlines to fetch
 */
export const getUpcomingDeadlines = async (limit = 5) => {
    return fetchClient(`/api/cdc/dashboard/upcoming-deadlines?limit=${limit}`);
};

/**
 * Get recent activity feed
 * @param {number} limit - Number of recent activities to fetch
 */
export const getRecentActivity = async (limit = 8) => {
    return fetchClient(`/api/cdc/dashboard/recent-activity?limit=${limit}`);
};

/**
 * Get recent applications
 * @param {number} limit - Number of recent applications to fetch
 */
export const getRecentApplications = async (limit = 8) => {
    return fetchClient(`/api/cdc/dashboard/recent-applications?limit=${limit}`);
};

export default {
    getDashboardStats,
    getRecentNotifications,
    getUpcomingDeadlines,
    getRecentActivity,
    getRecentApplications,
};
