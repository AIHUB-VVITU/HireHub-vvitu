/**
 * Student Service
 * 
 * Handles API calls for student management
 */

import api from './api';

/**
 * Get all students
 * @param {Object} params - Query parameters (search, page, limit, eligibility)
 * @returns {Promise} List of students
 */
export const getAllStudents = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const endpoint = queryString ? `/cdc/students?${queryString}` : '/cdc/students';
  return api.get(endpoint);
};

/**
 * Get student by ID
 * @param {number|string} id - Student ID
 * @returns {Promise} Student details
 */
export const getStudentById = async (id) => {
  return api.get(`/cdc/students/${id}`);
};

/**
 * Get student applications
 * @param {number|string} studentId - Student ID
 * @returns {Promise} List of student applications
 */
export const getStudentApplications = async (studentId) => {
  return api.get(`/cdc/students/${studentId}/applications`);
};

/**
 * Get eligible students for a notification
 * @param {number|string} notificationId - Notification ID
 * @returns {Promise} List of eligible students
 */
export const getEligibleStudents = async (notificationId) => {
  return api.get(`/cdc/notifications/${notificationId}/eligible-students`);
};

/**
 * Export students data
 * @param {Object} params - Query parameters for filtering
 * @returns {Promise} Export data or download link
 */
export const exportStudents = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const endpoint = queryString 
    ? `/cdc/students/export?${queryString}` 
    : '/cdc/students/export';
  return api.get(endpoint);
};

export default {
  getAllStudents,
  getStudentById,
  getStudentApplications,
  getEligibleStudents,
  exportStudents,
};
