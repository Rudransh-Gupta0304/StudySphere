import { api } from './api';

export const noteService = {
  async getNotes(params = {}) {
    const { data } = await api.get('/notes', { params });
    return data.data;
  },

  async getNoteTags() {
    const { data } = await api.get('/notes/tags');
    return data.data;
  },

  async getNoteById(id) {
    const { data } = await api.get(`/notes/${id}`);
    return data.data;
  },

  async createNote(payload) {
    const { data } = await api.post('/notes', payload);
    return data.data;
  },

  async updateNote(id, payload) {
    const { data } = await api.put(`/notes/${id}`, payload);
    return data.data;
  },

  async togglePinNote(id) {
    const { data } = await api.patch(`/notes/${id}/pin`);
    return data.data;
  },

  async deleteNote(id) {
    const { data } = await api.delete(`/notes/${id}`);
    return data.data;
  },
};
