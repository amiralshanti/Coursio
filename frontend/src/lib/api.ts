import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  // For FormData, delete Content-Type so the browser sets it automatically
  // with the correct multipart boundary (required for multer to parse files)
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only auto-redirect if there's literally no token (not just expired/invalid)
    if (error.response?.status === 401 && error.response?.data?.code === 'NO_TOKEN') {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        const current = window.location.pathname;
        if (current !== '/login' && current !== '/register') {
          localStorage.setItem('redirectAfterLogin', current);
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
