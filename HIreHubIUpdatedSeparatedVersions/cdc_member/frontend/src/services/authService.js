/**
 * Authentication Service
 * 
 * Handles CDC member authentication
 */

import api, { auth } from './api';

/**
 * Login CDC member
 * @param {Object} credentials - Login credentials
 * @param {string} credentials.email - CDC member email
 * @param {string} credentials.password - Password
 * @returns {Promise} User data and token
 */
export const login = async (credentials) => {
  const response = await api.post('/auth/cdc/login', credentials);
  
  // Store token if provided (backend returns access_token)
  if (response.access_token) {
    auth.setToken(response.access_token);
  }
  
  return response;
};

/**
 * Logout CDC member
 * @returns {Promise} Success message
 */
export const logout = async () => {
  try {
    await api.post('/cdc/auth/logout');
  } finally {
    // Always remove token on logout
    auth.removeToken();
  }
};

/**
 * Get current CDC member profile
 * @returns {Promise} CDC member profile data
 */
export const getCurrentUser = async () => {
  return api.get('/auth/cdc/me');
};

/**
 * Refresh auth token
 * @returns {Promise} New token
 */
export const refreshToken = async () => {
  const response = await api.post('/cdc/auth/refresh');
  
  if (response.access_token) {
    auth.setToken(response.access_token);
  }
  
  return response;
};

/**
 * Update CDC member profile
 * @param {Object} profileData - Updated profile data
 * @returns {Promise} Updated profile
 */
export const updateProfile = async (profileData) => {
  return api.put('/cdc/auth/profile', profileData);
};

/**
 * Change password
 * @param {Object} passwordData - Password change data
 * @param {string} passwordData.currentPassword
 * @param {string} passwordData.newPassword
 * @returns {Promise} Success message
 */
export const changePassword = async (passwordData) => {
  return api.post('/cdc/auth/change-password', passwordData);
};

export default {
  login,
  logout,
  getCurrentUser,
  refreshToken,
  updateProfile,
  changePassword,
};
