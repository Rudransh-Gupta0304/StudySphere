import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './auth-context';
import { authService } from '../services/authService';
import { getStoredToken, setStoredToken } from '../services/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setAuthLoading(false);
      return null;
    }

    try {
      const data = await authService.getMe();
      setUser(data.user || null);
      return data.user || null;
    } catch {
      setStoredToken(null);
      setUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const token = getStoredToken();
    if (!token) {
      Promise.resolve().then(() => {
        if (active) setAuthLoading(false);
      });
      return () => {
        active = false;
      };
    }

    authService
      .getMe()
      .then((data) => {
        if (active) setUser(data.user || null);
      })
      .catch(() => {
        setStoredToken(null);
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setStoredToken(null);
      setUser(null);
    };
    window.addEventListener('studysphere:unauthorized', handleUnauthorized);
    return () =>
      window.removeEventListener(
        'studysphere:unauthorized',
        handleUnauthorized
      );
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await authService.register(payload);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      isAuthenticated: Boolean(user),
      authLoading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, authLoading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
