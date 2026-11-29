import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from './api.js';
import { saveSessionToken } from './session-token.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const authVersion = useRef(0);
  const refreshPromise = useRef(null);

  const refresh = useCallback(async () => {
    if (refreshPromise.current) return refreshPromise.current;

    const version = authVersion.current;
    const apply = (nextUser) => {
      if (version === authVersion.current) {
        setUser(nextUser);
        setLoading(false);
      }
      return nextUser;
    };

    const request = (async () => {
      try {
        const data = await api('/api/auth/me');
        return apply(data.user || null);
      } catch (error) {
        if (error?.status === 401) saveSessionToken('');
        return apply(null);
      } finally {
        if (version === authVersion.current) setLoading(false);
      }
    })();

    refreshPromise.current = request;
    try {
      return await request;
    } finally {
      if (refreshPromise.current === request) {
        refreshPromise.current = null;
      }
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(async (credentials) => {
    const data = await api('/api/auth/login', { method: 'POST', body: credentials });
    authVersion.current += 1;
    saveSessionToken(data.token);
    setUser(data.user);
    setLoading(false);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await api('/api/auth/register', { method: 'POST', body: payload });
    authVersion.current += 1;
    saveSessionToken(data.token);
    setUser(data.user);
    setLoading(false);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    authVersion.current += 1;
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } finally {
      authVersion.current += 1;
      saveSessionToken('');
      setUser(null);
      setLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, refresh, login, register, logout }),
    [user, loading, refresh, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
