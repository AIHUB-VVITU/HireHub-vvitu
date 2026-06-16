import { fetchClient } from './apiClient';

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

  downloadDocument: async (docId) => {
    // Check all possible unified storage locations for the token
    const token = sessionStorage.getItem("access_token") || 
                  localStorage.getItem('token') || 
                  localStorage.getItem('access_token');
    
    if (!token) {
      console.error("No authentication token found for download. Redirecting to login...");
      return { success: false, error: "Authentication required" };
    }

    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    
    // Direct URL with token for automatic browser download behavior
    const downloadUrl = `${baseUrl}/api/student/documents/${docId}/download?token=${token}`;
    
    // Create an invisible link and trigger it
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
