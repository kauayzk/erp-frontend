import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://erp-backend-3rgo.onrender.com',
  timeout: 20_000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      localStorage.removeItem('token');
      if (!window.location.pathname.startsWith('/login')) window.location.assign('/login');
    }
    if (status === 402 && window.location.pathname !== '/assinatura') {
      window.location.assign('/assinatura');
    }
    return Promise.reject(error);
  },
);
