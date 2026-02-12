import { fetchClient } from './apiClient';

const analyticsService = {
  // Get personal analytics (user stats vs branch average)
  getPersonalAnalytics: async () => {
    return fetchClient('/analytics/personal');
  },

  // Get branch-wise analytics
  getBranchAnalytics: async () => {
    return fetchClient('/analytics/branch');
  },

  // Get company-wise analytics
  getCompanyAnalytics: async () => {
    return fetchClient('/analytics/companies');
  },

  // Get skills analytics
  getSkillsAnalytics: async () => {
    return fetchClient('/analytics/skills');
  },

  // Get CGPA distribution analytics
  getCGPADistribution: async () => {
    return fetchClient('/analytics/cgpa-distribution');
  }
};

export default analyticsService;
