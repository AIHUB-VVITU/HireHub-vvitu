/**
 * API Base Configuration
 * 
 * This file provides the base fetch wrapper with:
 * - Base URL configuration
 * - Authentication headers
 * - Error handling
 * - Response parsing
 */

// Base API URL - Update this to match your backend URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001/api';

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

/**
 * Main fetch wrapper with error handling
 * 
 * @param {string} endpoint - API endpoint (e.g., '/cdc/notifications')
 * @param {Object} options - Fetch options
 * @returns {Promise} - Response data
 */
export async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Default headers
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Get auth token from localStorage if it exists
  const token = localStorage.getItem('cdc_auth_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    // Parse response body
    let data;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    // Handle error responses
    if (!response.ok) {
      throw new ApiError(
        data.message || data.detail || data.error?.message || 'An error occurred',
        response.status,
        data
      );
    }

    // Unwrap backend response structure { success: true, data: {...} }
    // If response has a 'data' field, return it, otherwise return the whole response
    if (data && typeof data === 'object' && 'data' in data) {
      return data.data;
    }

    return data;
  } catch (error) {
    // Network errors or ApiErrors
    if (error instanceof ApiError) {
      throw error;
    }
    
    // Network/Connection errors
    throw new ApiError(
      error.message || 'Network error - please check your connection',
      0,
      null
    );
  }
}

/**
 * Helper methods for common HTTP verbs
 */
export const api = {
  get: (endpoint, options = {}) => 
    apiFetch(endpoint, { ...options, method: 'GET' }),

  post: (endpoint, data, options = {}) =>
    apiFetch(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data),
    }),

  put: (endpoint, data, options = {}) =>
    apiFetch(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  patch: (endpoint, data, options = {}) =>
    apiFetch(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  delete: (endpoint, options = {}) =>
    apiFetch(endpoint, { ...options, method: 'DELETE' }),
};

/**
 * Authentication helpers
 */
export const auth = {
  setToken: (token) => {
    localStorage.setItem('cdc_auth_token', token);
  },
  
  getToken: () => {
    return localStorage.getItem('cdc_auth_token');
  },
  
  removeToken: () => {
    localStorage.removeItem('cdc_auth_token');
  },
  
  isAuthenticated: () => {
    return !!localStorage.getItem('cdc_auth_token');
  },
};

export default api;
