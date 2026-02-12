import { fetchClient } from './apiClient';

export const authService = {
  login: (email, password) =>
    fetchClient('/api/auth/student/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  signup: (payload) =>
    fetchClient('/api/auth/student/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  
  getCurrentUser: () =>
    fetchClient('/api/auth/student/me', {
      method: 'GET',
    }),
};
