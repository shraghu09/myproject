import axios from 'axios';

export const AUTH_STORAGE_KEY = 'jobtracker.auth';
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export function readAuth() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
}

export function saveAuth(auth) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
  window.dispatchEvent(new Event('jobtracker:auth-change'));
}

export function clearAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  window.dispatchEvent(new Event('jobtracker:auth-change'));
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const auth = readAuth();
  if (auth?.accessToken) config.headers.Authorization = `Bearer ${auth.accessToken}`;
  return config;
});

let refreshRequest;
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const auth = readAuth();
    if (error.response?.status !== 401 || !auth?.refreshToken || request?._retry || request?.url?.includes('/auth/')) {
      return Promise.reject(error);
    }

    request._retry = true;
    try {
      refreshRequest ??= axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken: auth.refreshToken });
      const { data } = await refreshRequest;
      saveAuth({ ...auth, ...data });
      request.headers.Authorization = `${data.tokenType || 'Bearer'} ${data.accessToken}`;
      return api(request);
    } catch (refreshError) {
      clearAuth();
      return Promise.reject(refreshError);
    } finally {
      refreshRequest = null;
    }
  },
);

export function getApiError(error) {
  const response = error?.response?.data;
  if (response?.fieldErrors && Object.keys(response.fieldErrors).length) {
    return Object.entries(response.fieldErrors).map(([field, message]) => `${field}: ${message}`).join(' · ');
  }
  return response?.message || error?.message || 'Something went wrong. Please try again.';
}

export default api;
