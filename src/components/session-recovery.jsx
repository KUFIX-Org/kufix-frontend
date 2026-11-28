import { Link } from 'react-router-dom';

export default function SessionRecovery() {
  return (
    <main className="ws-recovery">
      <div className="ws-recovery-card">
        <img src="/images/kufix-logo.svg" alt="KUFIX" width="180" height="47" />
        <h1>Please log in again</h1>
        <p>Your dashboard session has expired. Log in to continue to your workspace.</p>
        <div><Link className="ws-btn ws-btn-primary" to="/login">Go to login</Link></div>
      </div>
    </main>
  );
}
