import { fetchClient } from './apiClient';

const analyticsService = {
  // Get personal analytics (user stats vs branch average)
  getPersonalAnalytics: async () => {
    return fetchClient('/api/student/analytics/personal');
  },

  // Get branch-wise analytics
  getBranchAnalytics: async () => {
    return fetchClient('/api/student/analytics/branch');
  },

  // Get company-wise analytics
  getCompanyAnalytics: async () => {
    return fetchClient('/api/student/analytics/companies');
  },

  // Get skills analytics
  getSkillsAnalytics: async () => {
    return fetchClient('/api/student/analytics/skills');
  },

  // Get CGPA distribution analytics
  getCGPADistribution: async () => {
    return fetchClient('/api/student/analytics/cgpa-distribution');
  }
};

export default analyticsService;
