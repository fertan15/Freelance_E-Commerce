import axios from 'axios';

export const TOKEN_KEY = 'workfolk.accessToken';
export const USER_KEY = 'workfolk.user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  headers: { Accept: 'application/json' },
  timeout: 30_000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event('workfolk:unauthorized'));
    }
    const message = error.response?.data?.message || error.message || 'The request could not be completed.';
    return Promise.reject(Object.assign(new Error(message), { status: error.response?.status, details: error.response?.data }));
  },
);

export const unwrap = (response) => response?.data;
export const unwrapList = (response) => ({ items: response?.data || [], meta: response?.meta || { totalPages: 1, total: response?.data?.length || 0 } });
export default api;
