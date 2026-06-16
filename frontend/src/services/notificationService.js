import { fetchClient } from './apiClient';

const NOTIFICATION_RETENTION_HOURS = 48;
const NOTIFICATION_RETENTION_MS = NOTIFICATION_RETENTION_HOURS * 60 * 60 * 1000;

const getCurrentRole = () => {
  try {
    const userInfo = JSON.parse(sessionStorage.getItem('user_info') || '{}');
    return userInfo?.role || 'student';
  } catch {
    return 'student';
  }
};

const toIsoDate = (value) => {
  if (!value) return new Date().toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
};

const normalizeStatus = (value) => String(value || '').trim().toLowerCase();

const extractNotificationList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.notifications)) return response.data.notifications;
  if (Array.isArray(response?.notifications)) return response.notifications;
  return [];
};

const dedupeNotifications = (items = []) => {
  const seen = new Set();
  return items.filter((item) => {
    const id = item?.id ?? item?._id ?? item?.notificationId;
    if (!id) return true;
    const key = String(id);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const toNotificationDate = (value) => {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const isWithinRetentionWindow = (notification) => {
  const createdAt = toNotificationDate(notification?.createdAt || notification?.updatedAt || notification?.sentAt);
  if (!createdAt) return true;
  return Date.now() - createdAt.getTime() <= NOTIFICATION_RETENTION_MS;
};

const normalizeNotifications = (response) => dedupeNotifications(extractNotificationList(response)).filter(isWithinRetentionWindow);

const countUnreadNotifications = (response) => normalizeNotifications(response).filter((notification) => !notification?.isRead && !notification?.disabledFor?.length).length;

export const notificationService = {
  getNotifications: async () => {
    const role = getCurrentRole();

    if (role === 'student') {
      const response = await fetchClient('/api/student/notifications');
      return normalizeNotifications(response);
    }

    if (role === 'cdc_member') {
      const [allDrivesResponse, activeDrivesResponse] = await Promise.all([
        fetchClient('/api/cdc/notifications?limit=50'),
        fetchClient('/api/cdc/notifications?status=Active'),
      ]);
      const drives = [...(allDrivesResponse?.data?.notifications || []), ...(activeDrivesResponse?.data?.notifications || [])];
      return normalizeNotifications(drives)
        .filter((drive) => ['pending approval', 'rejected', 'closed', 'inactive', 'active'].includes(normalizeStatus(drive.status)))
        .map((drive) => ({
          id: drive.id,
          title: `${drive.company || 'Drive'} ${normalizeStatus(drive.status) === 'active' ? 'is active' : 'update'}`,
          message: `Status: ${drive.status || 'Updated'}`,
          type: normalizeStatus(drive.status) === 'rejected' ? 'error' : normalizeStatus(drive.status) === 'active' ? 'success' : 'warning',
          isRead: false,
          createdAt: toIsoDate(drive.updatedAt || drive.createdAt),
          actionUrl: `/cdc/jobs/${drive.id}`,
        }));
    }

    if (role === 'cdc_director') {
      const response = await fetchClient('/api/cdc/notifications/director');
      const items = normalizeNotifications(response).map((notification) => ({
        id: notification.id,
        title: notification.title,
        message: notification.message,
        type: notification.type || 'info',
        isRead: notification.isRead || false,
        createdAt: toIsoDate(notification.createdAt),
        actionUrl: notification?.meta?.action === 'meeting_created'
          ? '/director/meeting-approvals'
          : notification?.meta?.action === 'drive_approval'
            ? '/director/pending-approvals'
            : '/director/pending-approvals',
      }));

      return items
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 30);
    }

    if (role === 'counselor') {
      // Fetch counselor-specific notifications from backend
      const resp = await fetchClient('/api/counselor/notifications');
      const items = normalizeNotifications(resp).map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type || 'info',
        isRead: n.isRead || false,
        createdAt: n.createdAt || new Date().toISOString(),
        actionUrl: n.actionUrl || '/counselor/approvals',
      }));

      return items;
    }

    if (role === 'parent') {
      const response = await fetchClient('/api/parent/notifications');
      const items = normalizeNotifications(response?.notifications || response?.data?.notifications || response).map((notification) => ({
        id: notification.id,
        title: notification.title,
        message: notification.message,
        type: notification.type || 'info',
        isRead: notification.isRead || false,
        createdAt: notification.createdAt || new Date().toISOString(),
        actionUrl: notification.actionUrl || '/parent/child-profile',
      }));

      return items;
    }

    return [];
  },

  getUnreadCount: async () => {
    const role = getCurrentRole();

    if (role === 'student') {
      const notifications = await fetchClient('/api/student/notifications');
      return { count: countUnreadNotifications(notifications) };
    }

    if (role === 'cdc_member') {
      const [response, activeResponse] = await Promise.all([
        fetchClient('/api/cdc/notifications?limit=200'),
        fetchClient('/api/cdc/notifications?status=Active'),
      ]);
      const drives = [
        ...(response?.data?.notifications || []),
        ...(activeResponse?.data?.notifications || []),
      ];
      const count = normalizeNotifications(drives).filter((drive) => ['pending approval', 'rejected', 'closed', 'inactive', 'active'].includes(normalizeStatus(drive.status))).length;
      return { count };
    }

    if (role === 'cdc_director') {
      const response = await fetchClient('/api/cdc/notifications/director');
      return { count: countUnreadNotifications(response) };
    }

    if (role === 'counselor') {
      const response = await fetchClient('/api/counselor/notifications');
      return { count: countUnreadNotifications(response) };
    }

    if (role === 'parent') {
      const response = await fetchClient('/api/parent/notifications');
      return { count: response?.unreadCount ?? countUnreadNotifications(response?.notifications || response?.data?.notifications || response) };
    }

    return { count: 0 };
  },

  markAsRead: (id) => {
    const role = getCurrentRole();
    if (role === 'student') {
      return fetchClient(`/api/student/notifications/${id}/read`, {
        method: 'POST'
      });
    }
    if (role === 'counselor') {
      return fetchClient(`/api/counselor/notifications/${id}/read`, { method: 'POST' });
    }

    if (role === 'parent') {
      return fetchClient(`/api/parent/notifications/${id}/read`, { method: 'PUT' });
    }

    if (role === 'cdc_member' || role === 'cdc_director') {
      const endpoint = role === 'cdc_director'
        ? `/api/cdc/notifications/director/${id}/read`
        : `/api/cdc/notifications/${id}/read`;
      return fetchClient(endpoint, { method: 'POST' }).catch(() => ({ success: true }));
    }

    return Promise.resolve({ success: true });
  },

  markAllAsRead: () => {
    const role = getCurrentRole();
    if (role === 'student') {
      return fetchClient('/api/student/notifications/read-all', {
        method: 'POST',
      });
    }
    if (role === 'counselor') {
      return fetchClient('/api/counselor/notifications/read-all', { method: 'POST' });
    }

    if (role === 'parent') {
      return fetchClient('/api/parent/notifications/mark-all-read', { method: 'POST' });
    }

    if (role === 'cdc_member' || role === 'cdc_director') {
      const endpoint = role === 'cdc_director'
        ? '/api/cdc/notifications/director/read-all'
        : '/api/cdc/notifications/read-all';
      return fetchClient(endpoint, { method: 'POST' }).catch(() => ({ success: true }));
    }

    return Promise.resolve({ success: true });
  },

  deleteNotification: (id) => {
    const role = getCurrentRole();
    if (role === 'student') {
      return fetchClient(`/api/student/notifications/${id}`, {
        method: 'DELETE',
      });
    }
    if (role === 'parent') {
      return fetchClient(`/api/parent/notifications/${id}`, { method: 'DELETE' });
    }

    if (role === 'counselor') {
      return fetchClient(`/api/counselor/notifications/${id}`, { method: 'DELETE' }).catch(() => ({ success: true }));
    }

    return Promise.resolve({ success: true });
  },

  updateSettings: (settings) => {
    // For now, store in localStorage since backend endpoint doesn't exist
    localStorage.setItem('notificationSettings', JSON.stringify(settings));
    return Promise.resolve({ success: true, settings });
  },

  getSettings: () => {
    const stored = localStorage.getItem('notificationSettings');
    if (stored) {
      return Promise.resolve(JSON.parse(stored));
    }
    // Default settings
    return Promise.resolve({
      email: {
        drives: true,
        applications: true,
        announcements: true,
        interviews: true,
        general: false
      },
      push: {
        drives: true,
        applications: true,
        announcements: true,
        interviews: true,
        general: false
      }
    });
  },

  broadcastNotification: (data) =>
    fetchClient('/notifications/broadcast', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
