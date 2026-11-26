import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSessionToken } from '../lib/api.js';

export default function SessionRecovery() {
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = getSessionToken();
    if (token) {
      const params = new URLSearchParams(window.location.search);
      params.set('t', token);
      window.location.replace(`/dashboard?${params.toString()}`);
    } else {
      setChecking(false);
    }
  }, []);

  return (
    <main className="ws-recovery">
      <div className="ws-recovery-card">
        <img src="/images/kufix-logo.svg" alt="KUFIX" width="180" height="47" />
        {checking ? (
          <>
            <span className="ws-recovery-spinner" />
            <h1>Opening your dashboard…</h1>
            <p>Restoring your secure session.</p>
          </>
        ) : (
          <>
            <h1>Please log in again</h1>
            <p>Your dashboard session has expired. Log in to continue to your workspace.</p>
            <div><Link className="ws-btn ws-btn-primary" to="/login">Go to login</Link></div>
          </>
        )}
      </div>
    </main>
  );
}
