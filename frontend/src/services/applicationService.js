// services/applicationService.js

import { fetchClient } from './apiClient';

export const applicationService = {
  getMyApplications: () =>
    fetchClient('/api/student/applications/me'),

  getApplicationById: (id) =>
    fetchClient(`/api/student/applications/${id}`),

  getApplicationByIdWithFallback: async (id) => {
    try {
      return await fetchClient(`/api/student/applications/${id}`);
    } catch {
      return null;
    }
  },

  createApplication: (applicationData) =>
    fetchClient('/api/student/applications', {
      method: 'POST',
      body: JSON.stringify(applicationData),
    }),

  withdrawApplication: (id, reason) =>
    fetchClient(`/api/student/applications/${id}/withdraw`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  getApplicationStats: () =>
    fetchClient('/api/student/applications/stats'),

  // Resume management endpoints
  updateApplicationResume: (applicationId, resumeData) =>
    fetchClient(`/api/student/applications/${applicationId}/resume`, {
      method: 'POST',
      body: JSON.stringify(resumeData),
    }),

  getResumeHistory: (applicationId) =>
    fetchClient(`/api/student/applications/${applicationId}/resume/history`),

  // Get round-wise results for a specific drive
  getApplicationRoundResults: (driveId) =>
    fetchClient(`/api/student/applications/drive/${driveId}/round-results`),
};
