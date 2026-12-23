import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { clearAuth, readAuth } from '../services/api';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readAuth);

  useEffect(() => {
    const syncAuth = () => setAuth(readAuth());
    window.addEventListener('jobtracker:auth-change', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('jobtracker:auth-change', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const value = useMemo(() => ({
    auth,
    isAuthenticated: Boolean(auth?.accessToken),
    login: authService.login,
    register: authService.register,
    async logout() {
      try {
        await authService.logout();
      } catch {
        clearAuth();
      }
    },
  }), [auth]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
