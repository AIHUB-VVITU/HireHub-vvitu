// services/supersetService.js

import { fetchClient } from './apiClient';

export const supersetService = {
  getEmbeddedDashboardUrl: (dashboardId) =>
    fetchClient('/analytics/superset/embed', {
      method: 'POST',
      body: JSON.stringify({ dashboardId }),
    }),
};

export default supersetService;
