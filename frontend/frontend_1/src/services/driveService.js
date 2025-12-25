// services/driveService.js
import { fetchClient } from './apiClient';

export const driveService = {
  getAllDrives: () => fetchClient('/drives'),

  getDriveById: (id) => fetchClient(`/drives/${id}`),

  applyToDrive: (id, data) =>
    fetchClient(`/drives/${id}/apply`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Add active drives fetcher for dashboard
  getActiveDrives: () => fetchClient('/drives/active'),
};
