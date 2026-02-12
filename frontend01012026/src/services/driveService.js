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
    return fetchClient(`/drives${queryString ? '?' + queryString : ''}`);
  },

  getDriveById: (id) => fetchClient(`/drives/${id}`),

  getDriveStats: (id) => fetchClient(`/drives/${id}/stats`),

  applyToDrive: (id, data) =>
    fetchClient(`/drives/${id}/apply`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Add active drives fetcher for dashboard
  getActiveDrives: () => fetchClient('/drives/active'),

  // Get eligible students for a drive
  getEligibleStudents: (driveId) => fetchClient(`/drives/${driveId}/eligible-students`),

  // Drive updates
  getDriveUpdates: (driveId) => fetchClient(`/drives/${driveId}/updates`),
  
  createDriveUpdate: (driveId, content) =>
    fetchClient(`/drives/${driveId}/updates`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
};
