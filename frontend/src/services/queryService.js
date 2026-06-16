import { fetchClient } from './apiClient';

export const queryService = {
  // Student: Send a message (creates new session if none exists)
  studentSendMessage: async (driveId, message, attachments = []) => {
    const data = await fetchClient(`/queries/student/send?drive_id=${driveId}`, {
      method: 'POST',
      body: JSON.stringify({
        content: message,
        attachments: attachments
      })
    });
    return { data };
  },

  // Student: Get chat history for a specific drive
  getStudentChatHistory: async (driveId) => {
    const data = await fetchClient(`/queries/student/history/${driveId}`);
    return { data };
  },

  // Coordinator: Get all queries (overview list)
  getCoordinatorQueries: async () => {
    const data = await fetchClient('/queries/coordinator/all');
    return { data };
  },

  // Coordinator: Reply to a specific query
  coordinatorReply: async (queryId, message, attachments = []) => {
    const data = await fetchClient(`/queries/coordinator/reply/${queryId}`, {
      method: 'POST',
      body: JSON.stringify({
        content: message,
        attachments: attachments
      })
    });
    return { data };
  },

  // Coordinator: Resolve/Close a query
  resolveQuery: async (queryId) => {
    const data = await fetchClient(`/queries/coordinator/resolve/${queryId}`, {
      method: 'PATCH'
    });
    return { data };
  },

  // Mark messages as read (Student side)
  markAsRead: async (driveId) => {
    return fetchClient(`/queries/student/mark-read/${driveId}`, {
      method: 'PATCH'
    });
  }
};

export default queryService;
