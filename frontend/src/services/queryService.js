import { fetchClient } from './apiClient';
import toast from 'react-hot-toast';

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
    
    // Emit notification for CDC member/coordinator
    if (data) {
      try {
        toast.success('Query submitted successfully! The drive creator will be notified.');
      } catch (err) {
        console.error('Failed to show notification:', err);
      }
    }
    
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
    
    // Emit notification for student
    if (data) {
      try {
        toast.success('Reply sent! The student will be notified.');
      } catch (err) {
        console.error('Failed to show notification:', err);
      }
    }
    
    return { data };
  },

  // Coordinator: Resolve/Close a query
  resolveQuery: async (queryId) => {
    const data = await fetchClient(`/queries/coordinator/resolve/${queryId}`, {
      method: 'PATCH'
    });
    
    if (data) {
      try {
        toast.success('Query resolved successfully.');
      } catch (err) {
        console.error('Failed to show notification:', err);
      }
    }
    
    return { data };
  },

  // Mark messages as read (Student side)
  markAsRead: async (driveId) => {
    return fetchClient(`/queries/student/mark-read/${driveId}`, {
      method: 'PATCH'
    });
  },

  // Get pending query count for a user
  getPendingQueryCount: async () => {
    try {
      const queries = await fetchClient('/queries/coordinator/all');
      const allQueries = Array.isArray(queries) ? queries : (queries?.data || []);
      return allQueries.filter(q => q.status === 'pending' || q.status === 'unread').length;
    } catch (err) {
      console.error('Failed to get pending query count:', err);
      return 0;
    }
  },

  // Get unread query count for a student on a specific drive
  getUnreadQueryCount: async (driveId) => {
    try {
      const history = await fetchClient(`/queries/student/history/${driveId}`);
      if (!history?.messages || !Array.isArray(history.messages)) return 0;
      
      // Count messages from coordinator that are unread
      return history.messages.filter(msg => 
        msg.sender_role === 'cdc_member' && 
        msg.status !== 'read'
      ).length;
    } catch (err) {
      console.error('Failed to get unread query count:', err);
      return 0;
    }
  }
};

export default queryService;
