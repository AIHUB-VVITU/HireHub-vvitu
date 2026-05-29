import { fetchClient } from './apiClient';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');

const toIntOrUndefined = (value) => {
  if (value === null || value === undefined || value === '') return undefined;
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? undefined : parsed;
};

const toFloatOrUndefined = (value) => {
  if (value === null || value === undefined || value === '') return undefined;
  const parsed = Number.parseFloat(value);
  return Number.isNaN(parsed) ? undefined : parsed;
};

const normalizeProfileUpdatePayload = (data = {}) => {
  const payload = { ...data };

  if (payload.cgpa !== undefined) {
    payload.cgpa = toFloatOrUndefined(payload.cgpa);
  }

  if (payload.backlogs !== undefined) {
    payload.backlogs = toIntOrUndefined(payload.backlogs);
  }

  if (Array.isArray(payload.skills)) {
    payload.skills = payload.skills.map((skill) => String(skill || '').trim()).filter(Boolean);
  }

  if (payload.address) {
    payload.address = {
      ...payload.address,
    };

    const normalizedPincode = String(payload.address.pincode || '').replace(/\D/g, '').slice(0, 6);
    if (normalizedPincode.length === 6) {
      payload.address.pincode = normalizedPincode;
    } else {
      delete payload.address.pincode;
    }

    Object.keys(payload.address).forEach((key) => {
      if (payload.address[key] === '') {
        delete payload.address[key];
      }
    });
  }

  if (payload.parentDetails) {
    // Trim and remove empty values
    const pd = { ...payload.parentDetails };
    Object.keys(pd).forEach((k) => {
      if (pd[k] === '' || pd[k] === null || pd[k] === undefined) delete pd[k];
      else if (typeof pd[k] === 'string') pd[k] = pd[k].trim();
    });

    if (Object.keys(pd).length > 0) payload.parentDetails = pd;
    else delete payload.parentDetails;
  }

  if (payload.education) {
    payload.education = {
      ...payload.education,
      tenth: payload.education.tenth ? {
        ...payload.education.tenth,
        year: toIntOrUndefined(payload.education.tenth.year),
        percentage: toFloatOrUndefined(payload.education.tenth.percentage),
      } : payload.education.tenth,
      twelfth: payload.education.twelfth ? {
        ...payload.education.twelfth,
        year: toIntOrUndefined(payload.education.twelfth.year),
        percentage: toFloatOrUndefined(payload.education.twelfth.percentage),
      } : payload.education.twelfth,
      graduation: payload.education.graduation ? {
        ...payload.education.graduation,
        startYear: toIntOrUndefined(payload.education.graduation.startYear),
        expectedGraduation: toIntOrUndefined(payload.education.graduation.expectedGraduation),
        currentCgpa: toFloatOrUndefined(payload.education.graduation.currentCgpa),
        totalBacklogs: toIntOrUndefined(payload.education.graduation.totalBacklogs),
        clearedBacklogs: toIntOrUndefined(payload.education.graduation.clearedBacklogs),
        activeBacklogs: toIntOrUndefined(payload.education.graduation.activeBacklogs),
        semesterGrades: Array.isArray(payload.education.graduation.semesterGrades)
          ? payload.education.graduation.semesterGrades
              .map((grade) => toFloatOrUndefined(grade))
              .filter((grade) => grade !== undefined)
          : payload.education.graduation.semesterGrades,
      } : payload.education.graduation,
    };
  }

  return payload;
};

export const studentService = {
  getProfile: () => fetchClient('/api/student/profile/me'),

  getCounselors: () => fetchClient('/api/student/profile/counselors'),

  saveOnboardingCounselor: (counselorId) =>
    fetchClient('/api/student/profile/onboarding/select_counselor', {
      method: 'POST',
      body: JSON.stringify({ counselorId }),
    }),

  updateProfile: (data) =>
    fetchClient('/api/student/profile/me', {
      method: 'PUT',
      body: JSON.stringify(normalizeProfileUpdatePayload(data)),
    }),

  submitForVerification: () =>
    fetchClient('/api/student/profile/submit_for_verification', {
      method: 'POST',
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

