import { Link } from 'react-router-dom';
import { Footer, Header } from '../components/site.jsx';

export default function NotFoundPage() {
  return (
    <>
      <Header />
      <main className="ws-recovery">
        <div className="ws-recovery-card">
          <span className="ws-eyebrow">404 · PAGE NOT FOUND</span>
          <h1>This page isn’t here.</h1>
          <p>The link may be out of date. Head back to the homepage, explore services, or open your dashboard if you’re signed in.</p>
          <div>
            <Link className="ws-btn ws-btn-primary" to="/">Go to homepage</Link>
            <Link className="ws-btn ws-btn-outline" to="/dashboard">Open dashboard</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
