import { fetchClient } from './apiClient';

export const documentService = {
  getMyDocuments: () =>
    fetchClient('/api/student/documents'),

  uploadDocument: async ({ file, type }) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentType', type);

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
      return fetchClient(`/api/student/documents/${docId}/download`);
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
    const res = await fetchClient('/documents/has-resume');
    return res.hasResume;
  },

};
