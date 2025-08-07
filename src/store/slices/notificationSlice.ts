import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

interface Notification {
  id: string;
  recipientId: string;
  senderId: string;
  senderName: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success' | 'announcement' | 'reminder';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  readStatus: boolean;
  actionUrl?: string;
  actionText?: string;
  scheduledAt?: string;
  expiresAt?: string;
  createdAt: string;
  readAt?: string;
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'general' | 'academic' | 'event' | 'emergency' | 'holiday';
  targetAudience: string[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
  publishedAt: string;
  expiresAt?: string;
  attachments: any[];
  createdBy: string;
  createdByName: string;
  isPublished: boolean;
}

interface NotificationState {
  notifications: Notification[];
  announcements: Announcement[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  filters: {
    type: string;
    priority: string;
    readStatus: string;
    dateRange: { start: string; end: string };
  };
}

const initialState: NotificationState = {
  notifications: [],
  announcements: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
  filters: {
    type: '',
    priority: '',
    readStatus: '',
    dateRange: { start: '', end: '' },
  },
};

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async (params: { 
    page?: number; 
    limit?: number; 
    type?: string; 
    readStatus?: boolean;
  } = {}) => {
    const response = await api.get('/notifications', { params });
    return response.data;
  }
);

export const markAsRead = createAsyncThunk(
  'notifications/markAsRead',
  async (notificationId: string) => {
    const response = await api.put(`/notifications/${notificationId}/read`);
    return response.data;
  }
);

export const markAllAsRead = createAsyncThunk(
  'notifications/markAllAsRead',
  async () => {
    const response = await api.put('/notifications/read-all');
    return response.data;
  }
);

export const deleteNotification = createAsyncThunk(
  'notifications/deleteNotification',
  async (notificationId: string) => {
    await api.delete(`/notifications/${notificationId}`);
    return notificationId;
  }
);

export const sendNotification = createAsyncThunk(
  'notifications/sendNotification',
  async (data: {
    recipientIds: string[];
    title: string;
    message: string;
    type: string;
    priority: string;
    actionUrl?: string;
    actionText?: string;
    scheduledAt?: string;
  }) => {
    const response = await api.post('/notifications', data);
    return response.data;
  }
);

export const fetchAnnouncements = createAsyncThunk(
  'notifications/fetchAnnouncements',
  async (params: { type?: string; published?: boolean } = {}) => {
    const response = await api.get('/announcements', { params });
    return response.data;
  }
);

export const createAnnouncement = createAsyncThunk(
  'notifications/createAnnouncement',
  async (data: Partial<Announcement>) => {
    const response = await api.post('/announcements', data);
    return response.data;
  }
);

export const updateAnnouncement = createAsyncThunk(
  'notifications/updateAnnouncement',
  async ({ id, data }: { id: string; data: Partial<Announcement> }) => {
    const response = await api.put(`/announcements/${id}`, data);
    return response.data;
  }
);

export const deleteAnnouncement = createAsyncThunk(
  'notifications/deleteAnnouncement',
  async (id: string) => {
    await api.delete(`/announcements/${id}`);
    return id;
  }
);

export const sendBulkNotifications = createAsyncThunk(
  'notifications/sendBulkNotifications',
  async (data: {
    targetAudience: string[];
    title: string;
    message: string;
    type: string;
    priority: string;
    filters?: any;
  }) => {
    const response = await api.post('/notifications/bulk', data);
    return response.data;
  }
);

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearError: (state) => {
      state.error = null;
    },
    addRealTimeNotification: (state, action) => {
      state.notifications.unshift(action.payload);
      if (!action.payload.readStatus) {
        state.unreadCount += 1;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notifications = action.payload.notifications || [];
        state.unreadCount = action.payload.unreadCount || 0;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch notifications';
      })
      .addCase(markAsRead.fulfilled, (state, action) => {
        const notification = state.notifications.find(n => n.id === action.payload.id);
        if (notification && !notification.readStatus) {
          notification.readStatus = true;
          notification.readAt = action.payload.readAt;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      .addCase(markAllAsRead.fulfilled, (state) => {
        state.notifications.forEach(n => {
          n.readStatus = true;
          n.readAt = new Date().toISOString();
        });
        state.unreadCount = 0;
      })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        const notification = state.notifications.find(n => n.id === action.payload);
        if (notification && !notification.readStatus) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
        state.notifications = state.notifications.filter(n => n.id !== action.payload);
      })
      .addCase(fetchAnnouncements.fulfilled, (state, action) => {
        state.announcements = action.payload.announcements || [];
      })
      .addCase(createAnnouncement.fulfilled, (state, action) => {
        state.announcements.unshift(action.payload);
      })
      .addCase(updateAnnouncement.fulfilled, (state, action) => {
        const index = state.announcements.findIndex(a => a.id === action.payload.id);
        if (index !== -1) {
          state.announcements[index] = action.payload;
        }
      })
      .addCase(deleteAnnouncement.fulfilled, (state, action) => {
        state.announcements = state.announcements.filter(a => a.id !== action.payload);
      });
  },
});

export const { setFilters, clearError, addRealTimeNotification } = notificationSlice.actions;
export default notificationSlice.reducer;