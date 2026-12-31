import { api } from './api';

export const notificationService = {
  async getNotifications(params = {}) {
    const { data } = await api.get('/notifications', { params });
    return data.data;
  },

  async markNotificationRead(id) {
    const { data } = await api.patch(`/notifications/${id}/read`);
    return data.data;
  },

  async markAllNotificationsRead() {
    const { data } = await api.patch('/notifications/read-all');
    return data.data;
  },

  async deleteNotification(id) {
    const { data } = await api.delete(`/notifications/${id}`);
    return data.data;
  },

  async clearAllNotifications() {
    const { data } = await api.delete('/notifications');
    return data.data;
  },
};
