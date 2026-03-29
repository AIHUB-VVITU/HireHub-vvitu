import { fetchClient } from './apiClient';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');

export const studentService = {
  getProfile: () => fetchClient('/api/student/profile/me'),

  updateProfile: (data) =>
    fetchClient('/api/student/profile/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  // Profile Photo
  uploadProfilePhoto: (formData) => {
    const token = sessionStorage.getItem('access_token');
    return fetch(`${API_BASE_URL}/api/student/profile/photo`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }).then((res) => {
      if (!res.ok) throw new Error('Failed to upload photo');
      return res.json();
    });
  },

  // Projects
  addProject: (project) =>
    fetchClient('/api/student/profile/projects', {
      method: 'POST',
      body: JSON.stringify(project),
    }),

  updateProject: (projectId, project) =>
    fetchClient(`/api/student/profile/projects/${projectId}`, {
      method: 'PUT',
      body: JSON.stringify(project),
    }),

  deleteProject: (projectId) =>
    fetchClient(`/api/student/profile/projects/${projectId}`, {
      method: 'DELETE',
    }),

  // Experience
  addExperience: (experience) =>
    fetchClient('/api/student/profile/experience', {
      method: 'POST',
      body: JSON.stringify(experience),
    }),

  updateExperience: (expId, experience) =>
    fetchClient(`/api/student/profile/experience/${expId}`, {
      method: 'PUT',
      body: JSON.stringify(experience),
    }),

  deleteExperience: (expId) =>
    fetchClient(`/api/student/profile/experience/${expId}`, {
      method: 'DELETE',
    }),

  // Achievements
  addAchievement: (achievement) =>
    fetchClient('/api/student/profile/achievements', {
      method: 'POST',
      body: JSON.stringify(achievement),
    }),

  updateAchievement: (achId, achievement) =>
    fetchClient(`/api/student/profile/achievements/${achId}`, {
      method: 'PUT',
      body: JSON.stringify(achievement),
    }),

  deleteAchievement: (achId) =>
    fetchClient(`/api/student/profile/achievements/${achId}`, {
      method: 'DELETE',
    }),

  // Certifications
  addCertification: (certification) =>
    fetchClient('/api/student/profile/certifications', {
      method: 'POST',
      body: JSON.stringify(certification),
    }),

  updateCertification: (certId, certification) =>
    fetchClient(`/api/student/profile/certifications/${certId}`, {
      method: 'PUT',
      body: JSON.stringify(certification),
    }),

  deleteCertification: (certId) =>
    fetchClient(`/api/student/profile/certifications/${certId}`, {
      method: 'DELETE',
    }),
};

