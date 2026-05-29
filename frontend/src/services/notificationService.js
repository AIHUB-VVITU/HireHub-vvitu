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
      const [pendingDrives, pendingMeetings] = await Promise.all([
        fetchClient('/api/cdc/notifications/pending-approvals'),
        fetchClient('/api/meetings/pending'),
      ]);

      const driveItems = (pendingDrives?.data || []).map((drive) => ({
        id: `drive-${drive.id}`,
        title: 'Drive approval pending',
        message: `${drive.company || 'Drive'} is waiting for CDS director approval`,
        type: 'warning',
        isRead: false,
        createdAt: toIsoDate(drive.createdAt),
        actionUrl: '/director/pending-approvals',
      }));

      const meetingItems = (pendingMeetings?.data || []).map((meeting) => ({
        id: `meeting-${meeting.id}`,
        title: 'Meeting approval pending',
        message: `${meeting.title || 'Meeting'} is waiting for approval`,
        type: 'info',
        isRead: false,
        createdAt: toIsoDate(meeting.createdAt),
        actionUrl: '/director/meeting-approvals',
      }));

      const activeDriveItems = (await fetchClient('/api/cdc/notifications?status=Active'))?.data?.notifications || [];
      const activeMeetingItems = (await fetchClient('/api/meetings/approved'))?.data?.meetings || [];

      const activeItems = [
        ...activeDriveItems.map((drive) => ({
          id: `active-drive-${drive.id}`,
          title: 'Drive active',
          message: `${drive.company || 'Drive'} is now live and visible to students`,
          type: 'success',
          isRead: false,
          createdAt: toIsoDate(drive.approvedAt || drive.updatedAt || drive.createdAt),
          actionUrl: `/director/drives/${drive.id}`,
        })),
        ...activeMeetingItems.map((meeting) => ({
          id: `active-meeting-${meeting.id || meeting._id}`,
          title: 'Meeting active',
          message: `${meeting.title || 'Meeting'} is approved and available`,
          type: 'success',
          isRead: false,
          createdAt: toIsoDate(meeting.approvedAt || meeting.createdAt),
          actionUrl: '/director/meeting-approvals',
        })),
      ];

      return [...driveItems, ...meetingItems, ...activeItems]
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
      const [pendingDrives, pendingMeetings] = await Promise.all([
        fetchClient('/api/cdc/notifications/pending-approvals'),
        fetchClient('/api/meetings/pending'),
      ]);
      const activeDrives = await fetchClient('/api/cdc/notifications?status=Active');
      const activeMeetings = await fetchClient('/api/meetings/approved');
      return {
        count: (pendingDrives?.data || []).length + (pendingMeetings?.data || []).length + (activeDrives?.data?.notifications || []).length + (activeMeetings?.data?.meetings || []).length,
      };
    }

    if (role === 'counselor') {
      const dashboard = await fetchClient('/api/counselor/dashboard');
      return { count: dashboard?.stats?.activeApplications || 0 };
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
    return Promise.resolve({ success: true });
  },

  markAllAsRead: () => {
    const role = getCurrentRole();
    if (role === 'student') {
      return fetchClient('/api/student/notifications/read-all', {
        method: 'POST',
      });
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
