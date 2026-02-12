// services/applicationService.js

import { fetchClient } from './apiClient';

export const applicationService = {
  getMyApplications: () =>
    fetchClient('/applications/me'),

  getApplicationById: (id) =>
    fetchClient(`/applications/${id}`),

  getApplicationByIdWithFallback: async (id) => {
    try {
      return await fetchClient(`/applications/${id}`);
    } catch {
      return null;
    }
  },

  createApplication: (applicationData) =>
    fetchClient('/applications', {
      method: 'POST',
      body: JSON.stringify(applicationData),
    }),

  withdrawApplication: (id, reason) =>
    fetchClient(`/applications/${id}/withdraw`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  getApplicationStats: () =>
    fetchClient('/applications/stats'),

  // Resume management endpoints
  updateApplicationResume: (applicationId, resumeData) =>
    fetchClient(`/applications/${applicationId}/resume`, {
      method: 'POST',
      body: JSON.stringify(resumeData),
    }),

  getResumeHistory: (applicationId) =>
    fetchClient(`/applications/${applicationId}/resume/history`),
};
