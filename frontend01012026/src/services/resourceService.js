// services/resourceService.js
import { fetchClient } from './apiClient';

export const resourceService = {
  getAllResources: (category = null) => {
    const url = category ? `/resources/hub?category=${category}` : '/resources/hub';
    return fetchClient(url);
  },

  getResourceById: (id) => fetchClient(`/resources/hub/${id}`),

  createResource: (data) =>
    fetchClient('/resources/hub', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  uploadResource: (data) =>
    fetchClient('/resources/hub', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  upvoteResource: (id) =>
    fetchClient(`/resources/hub/${id}/upvote`, {
      method: 'POST',
    }),

  toggleBookmark: (id) =>
    fetchClient(`/resources/hub/${id}/bookmark`, {
      method: 'POST',
    }),

  markComplete: (id) =>
    fetchClient(`/resources/hub/${id}/complete`, {
      method: 'POST',
    }),

  addReview: (id, rating, comment) =>
    fetchClient(`/resources/hub/${id}/review`, {
      method: 'POST',
      body: JSON.stringify({ rating, comment }),
    }),

  trackDownload: (id) =>
    fetchClient(`/resources/hub/${id}/download`, {
      method: 'POST',
    }),

  getCategories: () => fetchClient('/resources/hub/categories/all'),
};
