import { fetchClient } from './apiClient';
import { getApiBaseUrl } from '../config/apiBase';

export const documentService = {
  getMyDocuments: () =>
    fetchClient('/api/student/documents'),

  // ✅ NEW: Get documents for a specific drive
  getDocumentsForDrive: (driveId) =>
    fetchClient(`/api/student/documents/for-drive/${driveId}`),

  uploadDocument: async ({ file, type }) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentType', type);

    return fetchClient('/api/student/documents', {
      method: 'POST',
      body: formData,
    });
  },
  
  // ✅ NEW: Upload document with drive association
  uploadDocumentForDrive: async (file, documentType, driveId) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentType', documentType);
    formData.append('driveId', driveId);

    return fetchClient('/api/student/documents', {
      method: 'POST',
      body: formData,
    });
  },
  
  uploadDocumentFormData: async (formData) => {
    return fetchClient('/api/student/documents', {
      method: 'POST',
      body: formData,
    });
  },

  downloadDocument: async (docId, options = {}) => {
    // options.raw: if true, return the raw fetch Response so callers can call .blob()
    // default behavior (raw=false) preserves previous behavior: trigger browser download via link
    const { raw = false } = options;

    const token = sessionStorage.getItem("access_token") || 
                  localStorage.getItem('token') || 
                  localStorage.getItem('access_token');

    if (!token) {
      console.error("No authentication token found for download. Redirecting to login...");
      return { success: false, error: "Authentication required" };
    }

    const baseUrl = getApiBaseUrl();
    const endpoint = `${baseUrl}/api/student/documents/${docId}/download`;

    if (raw) {
      const res = await fetch(endpoint, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!res.ok) {
        throw new Error('Failed to fetch document');
      }

      return res;
    }

    // Default: trigger browser download via a link with token query param
    const downloadUrl = `${endpoint}?token=${token}`;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', ''); // Triggers browser download dialog
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return { success: true, url: downloadUrl };
  },


  deleteDocument: (id) =>
    fetchClient(`/api/student/documents/${id}`, {
      method: 'DELETE',
    }),
  
  updateDocument: (id, data) =>
    fetchClient(`/api/student/documents/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
      headers: {
        'Content-Type': 'application/json',
      },
    }),
  
  getVersionHistory: (id) =>
    fetchClient(`/api/student/documents/${id}/versions`),
  
  restoreVersion: (id, versionId) =>
    fetchClient(`/api/student/documents/${id}/versions/${versionId}/restore`, {
      method: 'POST',
    }),
  
  hasResume: async () => {
    const res = await fetchClient('/api/student/documents/has-resume');
    return res.hasResume;
  },

};
