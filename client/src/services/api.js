import axios from 'axios';

export const TOKEN_KEY = 'placetrack_token';

const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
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
      (error.code === 'ECONNABORTED'
        ? 'Request timed out. Please check your connection.'
        : 'Unable to reach the server. Please make sure the backend is running.');

    const normalized = new Error(message);
    normalized.status = status;
    normalized.errors = error.response?.data?.errors || [];

    if (status === 401 && localStorage.getItem(TOKEN_KEY)) {
      const requestUrl = error.config?.url || '';
      if (!requestUrl.includes('/auth/login') && !requestUrl.includes('/auth/register')) {
        window.dispatchEvent(new CustomEvent('placetrack:unauthorized'));
      }
    }

    return Promise.reject(normalized);
  }
);

export default api;
