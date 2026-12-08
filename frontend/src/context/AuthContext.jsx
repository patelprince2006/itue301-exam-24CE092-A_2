import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './authContextValue';
import { fetchCurrentUser } from '../services/authService';

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem('swiftparcel_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [customer, setCustomer] = useState(() => readStoredUser());
  const [token, setToken] = useState(() => localStorage.getItem('swiftparcel_token'));
  const [initializing, setInitializing] = useState(() =>
    Boolean(localStorage.getItem('swiftparcel_token'))
  );

  const logout = useCallback(() => {
    localStorage.removeItem('swiftparcel_token');
    localStorage.removeItem('swiftparcel_user');
    setToken(null);
    setCustomer(null);
  }, []);

  const login = useCallback((userData, jwtToken) => {
    localStorage.setItem('swiftparcel_token', jwtToken);
    localStorage.setItem('swiftparcel_user', JSON.stringify(userData));
    setToken(jwtToken);
    setCustomer(userData);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('swiftparcel:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('swiftparcel:unauthorized', handleUnauthorized);
  }, [logout]);

  useEffect(() => {
    let active = true;
    const verifySession = async () => {
      if (!token) {
        setInitializing(false);
        return;
      }
      try {
        const res = await fetchCurrentUser();
        if (active && res.user) {
          setCustomer(res.user);
          localStorage.setItem('swiftparcel_user', JSON.stringify(res.user));
        }
      } catch {
        if (active) {
          logout();
        }
      } finally {
        if (active) setInitializing(false);
      }
    };
    verifySession();
    return () => {
      active = false;
    };
  }, [token, logout]);

  const value = useMemo(
    () => ({
      customer,
      user: customer,
      token,
      role: customer?.role || null,
      isAuthenticated: Boolean(token && customer),
      initializing,
      login,
      logout,
    }),
    [customer, token, initializing, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
