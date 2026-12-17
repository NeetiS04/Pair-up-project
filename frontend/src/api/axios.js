import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('pairup_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const hasToken = localStorage.getItem('pairup_token');
      if (hasToken && !error.config.url?.includes('/auth/login')) {
        localStorage.removeItem('pairup_token');
        localStorage.removeItem('pairup_user');
        window.dispatchEvent(new Event('pairup:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export default api;
