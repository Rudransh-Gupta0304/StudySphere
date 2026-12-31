import axios from 'axios';

export const AUTH_TOKEN_KEY = 'studysphere-auth-token';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export function getStoredToken() {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      error.message ||
      'Unable to communicate with StudySphere server';

    if (status === 401 && typeof window !== 'undefined') {
      const requestUrl = error.config?.url || '';
      const isAuthAttempt =
        requestUrl.includes('/auth/login') ||
        requestUrl.includes('/auth/register');

      if (!isAuthAttempt) {
        setStoredToken(null);
        window.dispatchEvent(new CustomEvent('studysphere:unauthorized'));
      }
    }

    const enriched = new Error(message);
    enriched.status = status;
    enriched.errors = error.response?.data?.errors || [];
    return Promise.reject(enriched);
  }
);

export const apiConfig = {
  baseUrl: API_BASE_URL,
};
