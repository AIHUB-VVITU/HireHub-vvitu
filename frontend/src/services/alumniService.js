/**
 * Alumni Service
 * API calls for Alumni module (Alumni Talks)
 */
import { fetchClient } from './apiClient';

// Dashboard
export const getAlumniDashboard = async () => {
  return await fetchClient('/api/alumni/dashboard');
};

export const getAlumniProfile = async () => {
  return await fetchClient('/api/alumni/profile');
};

export const updateAlumniProfile = async (payload) => {
  return await fetchClient('/api/alumni/profile', {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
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

export const sharePostAction = async (postId, channel = 'general') => {
  return await fetchClient(`/api/alumni/posts/${postId}/share`, {
    method: 'POST',
    body: JSON.stringify({ channel })
  });
};

export const likePost = async (postId) => {
  return await fetchClient(`/api/alumni/posts/${postId}/react`, {
    method: 'POST',
    body: JSON.stringify({ type: 'like' })
  });
};

export const replyToComment = async (postId, commentId, reply) => {
  return await fetchClient(`/api/alumni/posts/${postId}/comment/${commentId}/reply`, {
    method: 'POST',
    body: JSON.stringify({ reply })
  });
};

export const getMyPostAnalytics = async () => {
  return await fetchClient('/api/alumni/posts/analytics/my');
};

export const trackPostView = async (postId) => {
  return await fetchClient(`/api/alumni/posts/${postId}/view`, {
    method: 'POST'
  });
};
