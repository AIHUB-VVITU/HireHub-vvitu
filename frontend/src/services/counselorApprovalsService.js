import { fetchClient } from './apiClient';

const BASE = '/api/counselor/approvals';

export const counselorApprovalsService = {
  listLoginApprovals: () => fetchClient(`${BASE}/login`, { method: 'GET' }),
  handleLoginApproval: (payload) => fetchClient(`${BASE}/login`, { method: 'POST', body: JSON.stringify(payload) }),

  listPersonalDataApprovals: () => fetchClient(`${BASE}/personal_data`, { method: 'GET' }),
  handlePersonalDataApproval: (payload) => fetchClient(`${BASE}/personal_data`, { method: 'POST', body: JSON.stringify(payload) }),
};
