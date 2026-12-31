import { api, setStoredToken } from './api';

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    if (data.data?.token) {
      setStoredToken(data.data.token);
    }
    return data.data;
  },

  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    if (data.data?.token) {
      setStoredToken(data.data.token);
    }
    return data.data;
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    return data.data;
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      setStoredToken(null);
    }
  },

  async updateProfile(payload) {
    const { data } = await api.put('/users/profile', payload);
    return data.data;
  },

  async updatePreferences(payload) {
    const { data } = await api.patch('/users/preferences', payload);
    return data.data;
  },

  async changePassword(payload) {
    const { data } = await api.patch('/auth/password', payload);
    if (data.data?.token) {
      setStoredToken(data.data.token);
    }
    return data.data;
  },

  async exportUserData() {
    const { data } = await api.get('/users/export');
    return data.data;
  },
};
