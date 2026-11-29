import { useEffect } from 'react';
import { api, rememberSessionToken } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';

export default function DashboardSession({ token }) {
  const { refresh } = useAuth();

  useEffect(() => {
    if (!token) return;
    let active = true;
    rememberSessionToken(token);
    api('/api/auth/session', { method: 'POST', body: { token } })
      .catch(() => {})
      .finally(() => {
        if (active) refresh();
      });
    return () => {
      active = false;
    };
  }, [token, refresh]);

  return null;
}
