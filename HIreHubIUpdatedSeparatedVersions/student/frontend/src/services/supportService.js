// services/supportService.js
import { fetchClient } from './apiClient';

export const supportService = {
  getContacts: () => fetchClient('/api/student/support/contacts'),

  getContactsByRole: (role) => fetchClient(`/api/student/support/contacts/role/${role}`),

  getHierarchy: () => fetchClient('/api/student/support/hierarchy'),

  addContact: (data) =>
    fetchClient('/api/student/support/contacts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateContact: (id, data) =>
    fetchClient(`/api/student/support/contacts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteContact: (id) =>
    fetchClient(`/api/student/support/contacts/${id}`, {
      method: 'DELETE',
    }),
};
