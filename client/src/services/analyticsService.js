import { api } from './api';

export const analyticsService = {
  async getDashboardAnalytics() {
    const { data } = await api.get('/analytics/dashboard');
    return data.data;
  },

  async getWeeklyAnalytics() {
    const { data } = await api.get('/analytics/weekly');
    return data.data;
  },

  async getMonthlyAnalytics() {
    const { data } = await api.get('/analytics/monthly');
    return data.data;
  },

  async getSubjectAnalytics() {
    const { data } = await api.get('/analytics/subjects');
    return data.data;
  },
};
