import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import { Footer, Header, PageBanner, ProviderCard } from '../components/site.jsx';
import { useApi } from '../lib/use-api.js';

export default function ProfessionalsPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const query = params.toString();
  const { data: categoryData } = useApi('/api/categories');
  const { data: providerData } = useApi(`/api/providers${query ? `?${query}` : ''}`, { deps: [query] });
  const { data: reviewData } = useApi('/api/reviews');
  const categories = categoryData?.categories || [];
  const providers = providerData?.providers || [];
  const allReviews = reviewData?.reviews || [];

  function applyFilters(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = new URLSearchParams();
    for (const [key, value] of form.entries()) {
      if (value) next.set(key, String(value));
    }
    navigate(`/professionals${next.toString() ? `?${next}` : ''}`);
  }

  return (
    <>
      <Header />
      <main>
        <PageBanner
          eyebrow="FIND YOUR PERSON"
          title="The right hands for the job."
          description="Browse local professionals, review their verified credentials, compare ratings, and book directly or request a quote."
        />
        <section className="content-section">
          <div className="container filter-layout">
            <aside className="filter-panel">
              <h3>Filter results</h3>
              <form onSubmit={applyFilters}>
                <div className="form-field">
                  <label htmlFor="category">Service category</label>
                  <select name="category" id="category" defaultValue={params.get('category') || ''}>
                    <option value="">All services</option>
                    {categories.map((category) => (
                      <option value={category.name} key={category.slug}>{category.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="location">Location</label>
                  <input name="location" id="location" placeholder="e.g. Wuse, Abuja" defaultValue={params.get('location') || ''} />
                </div>
                <div className="form-field">
                  <label htmlFor="availability">Availability</label>
                  <select name="availability" id="availability" defaultValue={params.get('availability') || ''}>
                    <option value="">Any availability</option>
                    <option value="yes">Available now</option>
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="verified">Verification</label>
                  <select name="verified" id="verified" defaultValue={params.get('verified') || ''}>
                    <option value="">Any status</option>
                    <option value="yes">Checked profiles only</option>
                  </select>
                </div>
                <button className="btn btn-primary">Apply filters</button>
              </form>
              <Link to="/professionals" className="small-link" style={{ display: 'block', textAlign: 'center', marginTop: 16 }}>
                Clear filters
              </Link>
            </aside>
            <div>
              <div className="results-head">
                <div>
                  <h2>{params.get('category') || 'Explore professionals'}</h2>
                  <p>{providers.length} {providers.length === 1 ? 'profile' : 'profiles'} found · Abuja, Nigeria</p>
                </div>
                <Link to="/request-quote" className="text-link">Request a quote →</Link>
              </div>
              {providers.length ? (
                <div className="results-grid">
                  {providers.map((provider) => {
                    const own = allReviews.filter((review) => review.providerId === provider.id);
                    return (
                      <ProviderCard
                        key={provider.id}
                        provider={provider}
                        review={{
                          count: own.length,
                          average: own.length ? own.reduce((sum, review) => sum + Number(review.rating), 0) / own.length : 0,
                        }}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state">
                  <SearchX size={33} />
                  <h3>No professionals found</h3>
                  <p>Try a different category or broader location. New professionals are joining KUFIX every week.</p>
                  <Link to="/professionals" className="btn btn-primary">View all profiles</Link>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
