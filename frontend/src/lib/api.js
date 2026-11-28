import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const refreshClient = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isRefreshRequest = originalRequest?.url?.includes('/auth/login/refresh/');

    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry || isRefreshRequest) {
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    try {
      const response = await refreshClient.post('/auth/login/refresh/', {
        refresh: refreshToken,
      });
      const accessToken = response.data.access;
      localStorage.setItem('access_token', accessToken);
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user_role');
      localStorage.removeItem('user');
      if (typeof window !== 'undefined') {
        window.location.assign('/auth/login');
      }
      return Promise.reject(refreshError);
    }
  },
);

export const authApi = {
  login: (credentials) => api.post('/auth/login/', credentials),
  registerStudent: (payload) => api.post('/auth/register/student/', payload),
  registerIndustry: (payload) => api.post('/auth/register/industry/', payload),
  registerAcademic: (payload) => api.post('/auth/register/academic/', payload),
};

export default api;
