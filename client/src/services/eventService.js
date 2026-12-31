import { api } from './api';

export const eventService = {
  async getEvents(params = {}) {
    const { data } = await api.get('/events', { params });
    return data.data;
  },

  async getUpcomingEvents(days = 14) {
    const { data } = await api.get('/events/upcoming', { params: { days } });
    return data.data;
  },

  async getEventById(id) {
    const { data } = await api.get(`/events/${id}`);
    return data.data;
  },

  async createEvent(payload) {
    const { data } = await api.post('/events', payload);
    return data.data;
  },

  async updateEvent(id, payload) {
    const { data } = await api.put(`/events/${id}`, payload);
    return data.data;
  },

  async deleteEvent(id) {
    const { data } = await api.delete(`/events/${id}`);
    return data.data;
  },
};
