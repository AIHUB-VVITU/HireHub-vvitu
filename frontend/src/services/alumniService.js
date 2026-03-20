/**
 * Alumni Service
 * API calls for Alumni module (Alumni Talks)
 */
import { fetchClient } from './apiClient';

// Dashboard
export const getAlumniDashboard = async () => {
  return await fetchClient('/api/alumni/dashboard');
};

// Alumni Posts
export const getAllPosts = async (filters = {}) => {
  const params = new URLSearchParams(filters);
  return await fetchClient(`/api/alumni/posts?${params}`);
};

export const getMyPosts = async () => {
  return await fetchClient('/api/alumni/posts/my-posts');
};

export const getPost = async (postId) => {
  return await fetchClient(`/api/alumni/posts/${postId}`);
};

export const createPost = async (postData) => {
  return await fetchClient('/api/alumni/posts', {
    method: 'POST',
    body: JSON.stringify(postData)
  });
};

export const updatePost = async (postId, postData) => {
  return await fetchClient(`/api/alumni/posts/${postId}`, {
    method: 'PUT',
    body: JSON.stringify(postData)
  });
};

export const deletePost = async (postId) => {
  return await fetchClient(`/api/alumni/posts/${postId}`, {
    method: 'DELETE'
  });
};

// Reactions
export const reactToPost = async (postId, reactionType) => {
  return await fetchClient(`/api/alumni/posts/${postId}/react`, {
    method: 'POST',
    body: JSON.stringify({ type: reactionType })
  });
};

// Comments
export const commentOnPost = async (postId, comment) => {
  return await fetchClient(`/api/alumni/posts/${postId}/comment`, {
    method: 'POST',
    body: JSON.stringify({ comment })
  });
};
