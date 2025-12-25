import { fetchClient } from './apiClient';

export const studentService = {
  getProfile: () => fetchClient('/profile/me'),

  updateProfile: (data) =>
    fetchClient('/profile/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};
