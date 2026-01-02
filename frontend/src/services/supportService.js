// services/supportService.js
import { fetchClient } from './apiClient';

export const supportService = {
  getContacts: () => fetchClient('/support/contacts'),

  getContactsByRole: (role) => fetchClient(`/support/contacts/role/${role}`),

  getHierarchy: () => fetchClient('/support/hierarchy'),

  addContact: (data) =>
    fetchClient('/support/contacts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateContact: (id, data) =>
    fetchClient(`/support/contacts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteContact: (id) =>
    fetchClient(`/support/contacts/${id}`, {
      method: 'DELETE',
    }),
};
