// services/driveService.js
import { fetchClient } from './apiClient';

export const driveService = {
  getAllDrives: (params = {}) => {
    const queryParams = new URLSearchParams();
    
    // Add filter parameters
    if (params.sort_by) queryParams.append('sort_by', params.sort_by);
    if (params.order) queryParams.append('order', params.order);
    if (params.filter_eligible) queryParams.append('filter_eligible', params.filter_eligible);
    if (params.min_ctc !== undefined) queryParams.append('min_ctc', params.min_ctc);
    if (params.max_ctc !== undefined) queryParams.append('max_ctc', params.max_ctc);
    if (params.location) queryParams.append('location', params.location);
    
    const queryString = queryParams.toString();
    return fetchClient(`/api/student/drives${queryString ? '?' + queryString : ''}`);
  },

  getDriveById: (id) => fetchClient(`/api/student/drives/${id}`),

  getDriveStats: (id) => fetchClient(`/api/student/drives/${id}/stats`),

  applyToDrive: (id, data) =>
    fetchClient(`/api/student/drives/${id}/apply`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  logExternalRedirect: (id) =>
    fetchClient(`/api/student/drives/${id}/external/redirect`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  confirmExternalApplication: (id, data) =>
    fetchClient(`/api/student/drives/${id}/external/confirm`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getExternalTrack: (id) => fetchClient(`/api/student/drives/${id}/external/track`),

  // Add active drives fetcher for dashboard
  getActiveDrives: () => fetchClient('/api/student/drives/active'),

  // Get drives with student application status
  getDrivesWithApplicationStatus: () => fetchClient('/api/student/drives/with-applications/status'),

  // Get eligible students for a drive
  getEligibleStudents: (driveId) => fetchClient(`/api/student/drives/${driveId}/eligible-students`),

  // Drive updates
  getDriveUpdates: (driveId) => fetchClient(`/api/student/drives/${driveId}/updates`),
  
  createDriveUpdate: (driveId, content) =>
    fetchClient(`/api/student/drives/${driveId}/updates`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
};
