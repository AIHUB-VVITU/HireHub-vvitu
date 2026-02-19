import { fetchClient } from './apiClient';

export const authService = {
  login: (email, password, role = 'student') =>
    fetchClient('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, role }),
    }),

  signup: (payload) =>
    fetchClient('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  
  getCurrentUser: () =>
    fetchClient('/auth/me', {
      method: 'GET',
    }),
};
