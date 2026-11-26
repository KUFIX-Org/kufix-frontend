import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Footer, Header, PageBanner } from '../components/site.jsx';
import ActionForm from '../components/action-form.jsx';
import { useApi } from '../lib/use-api.js';
import { useAuth } from '../lib/auth.jsx';

export default function RequestQuotePage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data } = useApi('/api/categories');
  const categories = data?.categories || [];
  const error = params.get('error');

  return (
    <>
      <Header />
      <main>
        <PageBanner
          eyebrow="TELL US WHAT YOU NEED"
          title="Have a job in mind? Get a quote."
          description="Describe what needs doing. Relevant verified professionals will review your requirements and submit proposed pricing and schedules so you can compare."
        />
        <section className="content-section" style={{ background: '#f8faf9' }}>
          <div className="container">
            <div className="form-card">
              <h1>Tell us about your job</h1>
              <p>A little detail helps professionals understand the work and respond accurately.</p>
              {error && <div className="alert alert-error">{error}</div>}
              <ActionForm
                endpoint="/api/quote-requests"
                className="form-stack"
                buttonText="Submit quote request →"
                disabled={!user}
                onSuccess={() => navigate('/dashboard?tab=quotes')}
              >
                <div className="form-field">
                  <label htmlFor="category">Service category *</label>
                  <select id="category" name="category" defaultValue={params.get('category') || ''} required>
                    <option value="">Select a service</option>
                    {categories.map((category) => (
                      <option key={category.slug} value={category.name}>{category.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="description">Describe the job *</label>
                  <textarea
                    id="description"
                    name="description"
                    placeholder="What needs fixing or getting done? Include helpful details such as size, urgency, or known issues."
                    required
                  />
                  <div className="helper-text">Describe your requirements clearly to receive accurate quotations.</div>
                </div>
                <div className="form-field">
                  <label htmlFor="location">Where is the job? *</label>
                  <input id="location" name="location" placeholder="e.g. Garki, Abuja" defaultValue={user?.location || ''} required />
                </div>
                {!user && <p className="helper-text">Please <Link to="/login">log in</Link> as a customer to submit a quote request.</p>}
              </ActionForm>
              <p className="helper-text" style={{ marginTop: 18 }}>
                Once submitted, relevant registered service providers in your location will receive your job specifications and respond directly to your dashboard.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
