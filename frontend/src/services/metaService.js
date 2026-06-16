import api from './api';

export const getBranches = async () => {
  const res = await api.get('/api/reports/branches');
  // Expected response: { branches: [{code, name}, ...] }
  return res?.data || res;
};

export default {
  getBranches
};
