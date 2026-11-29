import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Footer, Header } from '../components/site.jsx';
import ActionForm from '../components/action-form.jsx';
import { useAuth } from '../lib/auth.jsx';
import { useApi } from '../lib/use-api.js';

export default function SignupPage() {
  const [searchParams] = useSearchParams();
  const role = searchParams.get('role') === 'provider' ? 'provider' : 'customer';
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const { data } = useApi('/api/categories');
  const categories = data?.categories || [];
  const queryError = searchParams.get('error');

  return (
    <>
      <Header />
      <main className="auth-wrap">
        <div className="auth-card">
          <div className="eyebrow"><span className="eyebrow-line" /> JOIN KUFIX</div>
          <h1>{role === 'provider' ? 'Grow with KUFIX.' : 'Let’s get things done.'}</h1>
          <p>
            {role === 'provider'
              ? 'Create a professional profile, showcase your skills, and connect with clients.'
              : 'Create your account to hire vetted professionals and request quotations.'}
          </p>
          <div className="role-tabs">
            <Link to="/signup" className={role === 'customer' ? 'active' : ''}>I need a service</Link>
            <Link to="/signup?role=provider" className={role === 'provider' ? 'active' : ''}>I provide services</Link>
          </div>
          {queryError && <div className="alert alert-error">{queryError}</div>}
          <ActionForm
            endpoint="/api/auth/register"
            className="form-stack"
            buttonText={`Create ${role} account →`}
            fields={{ role }}
            onSuccess={async () => {
              await refresh();
              navigate('/dashboard', { replace: true });
            }}
          >
            <div className="form-field">
              <label htmlFor="name">{role === 'provider' ? 'Your name or business name' : 'Full name'} *</label>
              <input id="name" name="name" placeholder="Enter your name" required />
            </div>
            <div className="form-field">
              <label htmlFor="email">Email address *</label>
              <input id="email" name="email" type="email" placeholder="you@example.com" required />
            </div>
            <div className="form-field">
              <label htmlFor="phone">Phone number *</label>
              <input id="phone" name="phone" type="tel" placeholder="+234 800 000 0000" required />
            </div>
            <div className="form-field">
              <label htmlFor="location">{role === 'provider' ? 'Business location' : 'Your location'} *</label>
              <input id="location" name="location" placeholder="e.g. Wuse 2, Abuja" required />
            </div>
            {role === 'provider' && (
              <>
                <div className="form-field">
                  <label htmlFor="category">Primary service category *</label>
                  <select id="category" name="category" required defaultValue="">
                    <option value="" disabled>Choose a category</option>
                    {categories.map((category) => (
                      <option key={category.slug} value={category.name}>{category.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Also offer these services (optional)</label>
                  <div className="service-categories-list">
                    {categories.map((category) => (
                      <label key={category.slug} className="service-category-option">
                        <input type="checkbox" name="servicesOffered" value={category.name} />
                        <span>{category.name}</span>
                      </label>
                    ))}
                  </div>
                  <span className="helper-text">Check every service you can offer. You can refine these in your profile settings.</span>
                </div>
                <div className="form-field">
                  <label htmlFor="bio">Describe your services *</label>
                  <textarea id="bio" name="bio" placeholder="Tell customers about your experience, expertise, and what you do best." required />
                </div>
              </>
            )}
            <div className="form-field">
              <label htmlFor="password">Password *</label>
              <input id="password" name="password" type="password" minLength={8} placeholder="At least 8 characters" required />
            </div>
          </ActionForm>
          <p className="helper-text" style={{ marginTop: 16 }}>
            By creating an account, you agree to our <Link to="/terms" className="small-link">Terms</Link> and{' '}
            <Link to="/privacy" className="small-link">Privacy Policy</Link>.
          </p>
          <p className="auth-bottom">Already have an account? <Link to="/login">Log in</Link></p>
        </div>
      </main>
      <Footer />
    </>
  );
}
