// services/mockTestService.js
import { fetchClient } from './apiClient';

export const mockTestService = {
  getAllTests: () => fetchClient('/mock-tests'),

  getTestById: (id) => fetchClient(`/mock-tests/${id}`),

  getTestsByCategory: (category) => fetchClient(`/mock-tests/category/${category}`),

  submitTest: (id, answers) =>
    fetchClient(`/mock-tests/${id}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    }),

  getTestResults: (id) => fetchClient(`/mock-tests/${id}/results`),

  getMyAttempts: () => fetchClient('/mock-tests/my-attempts'),
};
