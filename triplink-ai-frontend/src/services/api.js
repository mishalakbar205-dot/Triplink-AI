import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('triplink_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Don't redirect if the failed request is an auth endpoint (login/register)
      // or if we're already on the login page
      const isAuthRequest = error.config?.url?.includes('/auth/');
      const isOnLoginPage = window.location.pathname === '/login' || window.location.pathname === '/register';

      if (!isAuthRequest && !isOnLoginPage) {
        localStorage.removeItem('triplink_token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
