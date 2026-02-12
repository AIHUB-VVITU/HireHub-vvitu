import { fetchClient } from './apiClient';

export const documentService = {
  getMyDocuments: () =>
    fetchClient('/documents'),

  uploadDocument: async ({ file, type }) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentType', type);

    return fetchClient('/documents', {
      method: 'POST',
      body: formData,
    });
  },
  uploadDocumentFormData: async (formData) => {
    return fetchClient('/documents', {
      method: 'POST',
      body: formData,
    });
  },

  downloadDocument: async (docId) => {
      return fetchClient(`/documents/${docId}/download`);
  },


  deleteDocument: (id) =>
    fetchClient(`/documents/${id}`, {
      method: 'DELETE',
    }),
  
  updateDocument: (id, data) =>
    fetchClient(`/documents/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
      headers: {
        'Content-Type': 'application/json',
      },
    }),
  
  getVersionHistory: (id) =>
    fetchClient(`/documents/${id}/versions`),
  
  restoreVersion: (id, versionId) =>
    fetchClient(`/documents/${id}/versions/${versionId}/restore`, {
      method: 'POST',
    }),
  
  hasResume: async () => {
    const res = await fetchClient('/documents/has-resume');
    return res.hasResume;
  },

};
