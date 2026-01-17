import { fetchClient } from './apiClient';

export const studentService = {
  getProfile: () => fetchClient('/profile/me'),

  updateProfile: (data) =>
    fetchClient('/profile/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  // Profile Photo
  uploadProfilePhoto: (formData) => {
    const token = sessionStorage.getItem('access_token');
    return fetch(`${import.meta.env.VITE_API_URL}/profile/photo`, {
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
    fetchClient('/profile/projects', {
      method: 'POST',
      body: JSON.stringify(project),
    }),

  updateProject: (projectId, project) =>
    fetchClient(`/profile/projects/${projectId}`, {
      method: 'PUT',
      body: JSON.stringify(project),
    }),

  deleteProject: (projectId) =>
    fetchClient(`/profile/projects/${projectId}`, {
      method: 'DELETE',
    }),

  // Experience
  addExperience: (experience) =>
    fetchClient('/profile/experience', {
      method: 'POST',
      body: JSON.stringify(experience),
    }),

  updateExperience: (expId, experience) =>
    fetchClient(`/profile/experience/${expId}`, {
      method: 'PUT',
      body: JSON.stringify(experience),
    }),

  deleteExperience: (expId) =>
    fetchClient(`/profile/experience/${expId}`, {
      method: 'DELETE',
    }),

  // Achievements
  addAchievement: (achievement) =>
    fetchClient('/profile/achievements', {
      method: 'POST',
      body: JSON.stringify(achievement),
    }),

  updateAchievement: (achId, achievement) =>
    fetchClient(`/profile/achievements/${achId}`, {
      method: 'PUT',
      body: JSON.stringify(achievement),
    }),

  deleteAchievement: (achId) =>
    fetchClient(`/profile/achievements/${achId}`, {
      method: 'DELETE',
    }),

  // Certifications
  addCertification: (certification) =>
    fetchClient('/profile/certifications', {
      method: 'POST',
      body: JSON.stringify(certification),
    }),

  updateCertification: (certId, certification) =>
    fetchClient(`/profile/certifications/${certId}`, {
      method: 'PUT',
      body: JSON.stringify(certification),
    }),

  deleteCertification: (certId) =>
    fetchClient(`/profile/certifications/${certId}`, {
      method: 'DELETE',
    }),
};

