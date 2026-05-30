import { fetchClient } from './apiClient';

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

export const notificationService = {
  getNotifications: async () => {
    const role = getCurrentRole();

    if (role === 'student') {
      return fetchClient('/api/student/notifications');
    }

    if (role === 'cdc_member') {
      const [allDrivesResponse, activeDrivesResponse] = await Promise.all([
        fetchClient('/api/cdc/notifications?limit=50'),
        fetchClient('/api/cdc/notifications?status=Active'),
      ]);
      const drives = [...(allDrivesResponse?.data?.notifications || []), ...(activeDrivesResponse?.data?.notifications || [])];
      return drives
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
      const items = (response?.data?.notifications || []).map((notification) => ({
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
      const items = (resp?.data || []).map((n) => ({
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

    return [];
  },

  getUnreadCount: async () => {
    const role = getCurrentRole();

    if (role === 'student') {
      return fetchClient('/api/student/notifications/unread/count');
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
      const count = drives.filter((drive) => ['pending approval', 'rejected', 'closed', 'inactive', 'active'].includes(normalizeStatus(drive.status))).length;
      return { count };
    }

    if (role === 'cdc_director') {
      const response = await fetchClient('/api/cdc/notifications/director/unread/count');
      return { count: response?.count ?? response?.data?.count ?? 0 };
    }

    if (role === 'counselor') {
      const response = await fetchClient('/api/counselor/notifications/unread/count');
      return { count: response?.count ?? response?.data?.count ?? 0 };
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
