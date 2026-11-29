import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Footer, Header } from '../components/site.jsx';
import { useAuth } from '../lib/auth.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState(new URLSearchParams(window.location.search).get('error') || '');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      await login({ email: data.get('email'), password: data.get('password') });
      const from = location.state?.from;
      const target = from?.pathname ? `${from.pathname}${from.search || ''}` : '/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to log in');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Header />
      <main className="login-page">
        <div className="container login-layout-single">
          <section className="login-card">
            <div className="eyebrow"><span className="eyebrow-line" /> WELCOME BACK</div>
            <h1>Good to see<br /><em>you again.</em></h1>
            <p>Log in to manage your bookings, quotes, messages and profile, all in one place.</p>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={submit} className="form-stack">
              <div className="form-field">
                <label htmlFor="email">Email address</label>
                <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
              </div>
              <div className="form-field">
                <label htmlFor="password">Password</label>
                <input id="password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" required />
              </div>
              <button className="btn btn-primary login-submit" type="submit" disabled={busy}>
                {busy ? 'Logging in…' : 'Log in'} <ArrowRight size={17} />
              </button>
            </form>
            <p className="auth-bottom">
              New to KUFIX? <Link to="/signup">Create an account <ArrowRight size={14} /></Link>
            </p>
            <div className="login-footnote">
              <ShieldCheck size={17} />
              <span>Your account and payments are protected with bank-grade security.</span>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
