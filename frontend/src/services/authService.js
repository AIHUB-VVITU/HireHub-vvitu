import { fetchClient } from './apiClient';

/**
 * Auth Service — v2
 * Students:  Microsoft OAuth (no manual login/signup)
 * Staff:     Email + Password via /api/auth/staff/login (no signup)
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const authService = {
  /**
   * Staff login — email + password.
   * Role is returned from the backend (DB), not set by frontend.
   */
  staffLogin: async (email, password) => {
    const response = await fetchClient('/api/auth/staff/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    return response;
  },

  /**
   * Get student OAuth login URL.
   * Redirects browser to Microsoft login page.
   */
  getStudentOAuthUrl: () => {
    return `${API_URL}/api/auth/student/oauth/login`;
  },

  /**
   * Dev-only: student login without real OAuth.
   * Only works when MS_CLIENT_ID is not configured.
   */
  devStudentLogin: async (email, name = '') => {
    const response = await fetchClient('/api/auth/student/oauth/dev-login', {
      method: 'POST',
      body: JSON.stringify({ email, name }),
    });

    return response;
  },

  /**
   * Get current user info
   */
  getCurrentUser: (role = 'student') => {
    const roleEndpoints = {
      student: '/api/auth/student/me',
      cdc: '/api/auth/cdc/me',
    };

    const endpoint = roleEndpoints[role] || '/api/auth/student/me';

    return fetchClient(endpoint, {
      method: 'GET',
    });
  },

  /**
   * Logout — clear tokens
   */
  logout: () => {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user_data');
  },
};

export default authService;
