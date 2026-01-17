import { fetchClient } from './apiClient';

export const authService = {
  login: (email, password) =>
    fetchClient('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  signup: (payload) =>
    fetchClient('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
