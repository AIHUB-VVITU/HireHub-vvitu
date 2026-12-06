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

  /**
   * P2 — Applications are created via drive apply:
   * POST /api/student/drives/{driveId}/apply
   * Kept as a thin alias that requires driveId in the payload.
   */
  createApplication: (applicationData) => {
    const driveId = applicationData?.driveId || applicationData?.drive_id;
    if (!driveId) {
      return Promise.reject(new Error('createApplication requires driveId — use drive apply endpoint'));
    }
    const { driveId: _d1, drive_id: _d2, ...body } = applicationData || {};
    return fetchClient(`/api/student/drives/${driveId}/apply`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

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
