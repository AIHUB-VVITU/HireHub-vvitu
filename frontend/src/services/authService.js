import { fetchClient } from './apiClient';

export const authService = {
  login: (email, password, role = 'student') => {
    // Determine endpoint based on role
    let endpoint = '/auth/login'; // default for student
    
    if (role === 'cdc_member') {
      endpoint = '/api/cdc/auth/login';
    } else if (role === 'cdc_director') {
      endpoint = '/api/director/auth/login';
    } else if (role === 'hod') {
      endpoint = '/api/hod/auth/login';
    } else if (role === 'counselor') {
      endpoint = '/api/counselor/auth/login';
    } else if (role === 'parent') {
      endpoint = '/api/parent/auth/login';
    } else if (role === 'alumni') {
      endpoint = '/api/alumni/auth/login';
    }
    
    return fetchClient(endpoint, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
  },

  signup: (payload) => {
    // Determine endpoint based on role
    let endpoint = '/auth/signup'; // default for student
    
    if (payload.role === 'cdc_member') {
      endpoint = '/api/cdc/auth/signup';
    } else if (payload.role === 'cdc_director') {
      endpoint = '/api/director/auth/signup';
    } else if (payload.role === 'hod') {
      endpoint = '/api/hod/auth/signup';
    } else if (payload.role === 'counselor') {
      endpoint = '/api/counselor/auth/signup';
    } else if (payload.role === 'parent') {
      endpoint = '/api/parent/auth/signup';
    } else if (payload.role === 'alumni') {
      endpoint = '/api/alumni/auth/signup';
    }
    
    return fetchClient(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  
  getCurrentUser: () =>
    fetchClient('/auth/me', {
      method: 'GET',
    }),
};
