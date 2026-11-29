import { Link } from 'react-router-dom';
import { Footer, Header } from '../components/site.jsx';
import { useAuth } from '../lib/auth.jsx';

export default function NotFoundPage() {
  const { user } = useAuth();
  return (
    <>
      <Header />
      <main className="ws-recovery">
        <div className="ws-recovery-card">
          <span className="ws-eyebrow">404 · PAGE NOT FOUND</span>
          <h1>This page isn’t here.</h1>
          <p>
            {user
              ? 'The link may be out of date. Head back to your dashboard.'
              : 'The link may be out of date. Head back to the homepage, explore services, or open your dashboard if you’re signed in.'}
          </p>
          <div>
            {user ? (
              <Link className="ws-btn ws-btn-primary" to="/dashboard">Open dashboard</Link>
            ) : (
              <>
                <Link className="ws-btn ws-btn-primary" to="/">Go to homepage</Link>
                <Link className="ws-btn ws-btn-outline" to="/login">Log in</Link>
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
