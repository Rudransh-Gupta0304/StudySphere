import { api } from './api';

export const taskService = {
  async getTasks(params = {}) {
    const { data } = await api.get('/tasks', { params });
    return data.data;
  },

  async getTaskById(id) {
    const { data } = await api.get(`/tasks/${id}`);
    return data.data;
  },

  async createTask(payload) {
    const { data } = await api.post('/tasks', payload);
    return data.data;
  },

  async updateTask(id, payload) {
    const { data } = await api.put(`/tasks/${id}`, payload);
    return data.data;
  },

  async updateTaskStatus(id, status) {
    const { data } = await api.patch(
      `/tasks/${id}/status`,
      status ? { status } : {}
    );
    return data.data;
  },

  async bulkUpdateStatus(taskIds, status) {
    const { data } = await api.patch('/tasks/bulk-status', { taskIds, status });
    return data.data;
  },

  async deleteTask(id) {
    const { data } = await api.delete(`/tasks/${id}`);
    return data.data;
  },
};
