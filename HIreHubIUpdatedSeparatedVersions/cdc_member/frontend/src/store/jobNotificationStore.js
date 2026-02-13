import { create } from 'zustand';

/**
 * Job Notification Store
 * 
 * Client-side state management for notifications
 * Data is now fetched from backend API instead of being stored here
 * This store only manages temporary UI state
 */
const useJobNotificationStore = create((set) => ({
  // Temporary notification cache (populated from API)
  notifications: [],
  
  // Loading state
  isLoading: false,
  
  // Error state
  error: null,

  // Set notifications from API response
  setNotifications: (notifications) =>
    set({ notifications, error: null }),

  // Set single notification
  setNotification: (notification) =>
    set((state) => {
      const index = state.notifications.findIndex(n => n.id === notification.id);
      if (index >= 0) {
        const updated = [...state.notifications];
        updated[index] = notification;
        return { notifications: updated };
      }
      return { notifications: [notification, ...state.notifications] };
    }),

  // Remove notification from cache
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter(n => n.id !== id)
    })),

  // Set loading state
  setLoading: (isLoading) =>
    set({ isLoading }),

  // Set error state
  setError: (error) =>
    set({ error }),

  // Clear error
  clearError: () =>
    set({ error: null }),

  // Clear all data
  clear: () =>
    set({ notifications: [], error: null, isLoading: false }),
}));

export default useJobNotificationStore;
