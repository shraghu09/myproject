import api, { clearAuth, saveAuth } from './api';

export const authService = {
  async login(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    saveAuth(data);
    return data;
  },
  async register(details) {
    const { data } = await api.post('/auth/register', details);
    saveAuth(data);
    return data;
  },
  async logout() {
    const auth = JSON.parse(localStorage.getItem('jobtracker.auth') || 'null');
    try {
      if (auth?.refreshToken) await api.post('/auth/logout', { refreshToken: auth.refreshToken });
    } finally {
      clearAuth();
    }
  },
};
