import { useEffect } from 'react';
import { api, rememberSessionToken } from '../lib/api.js';

export default function DashboardSession({ token }) {
  useEffect(() => {
    if (!token) return;
    rememberSessionToken(token);
    api('/api/auth/session', { method: 'POST', body: { token } }).catch(() => {});
  }, [token]);
  return null;
}
