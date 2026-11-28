import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ClipboardCheck,
  Search,
  Users,
  Wrench,
} from 'lucide-react';
import { CategoryCards, Footer, Header, ProviderCard, SearchBar } from '../components/site.jsx';
import { useApi } from '../lib/use-api.js';

function reviewFor(reviews, providerId) {
  const own = reviews.filter((review) => review.providerId === providerId);
  return {
    count: own.length,
    average: own.length ? own.reduce((sum, review) => sum + Number(review.rating), 0) / own.length : 0,
  };
}

export default function HomePage() {
  const { data: providerData } = useApi('/api/providers');
  const { data: reviewData } = useApi('/api/reviews');
  const providers = providerData?.providers || [];
  const reviews = reviewData?.reviews || [];

  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="hero-badge">
                <span className="badge-pulse" /> LOCAL HOME SERVICES IN ABUJA
              </div>
              <h1>
                Find a reliable <em>local professional</em>
                <span className="heading-period">.</span>
              </h1>
              <p className="hero-description">
                Browse service profiles, compare experience, and send a booking request
                for work in Abuja.
              </p>
              <div className="hero-search"><SearchBar /></div>
            </div>
            <div className="hero-visual">
              <div
                className="hero-photo"
                role="img"
                aria-label="Professional technician working in a modern home"
              />
              <div className="hero-photo-overlay" />
            </div>
          </div>
        </section>

        <section className="section services-section" id="services">
          <div className="container">
            <div className="section-top">
              <div>
                <div className="eyebrow"><span className="eyebrow-line" /> WHAT CAN WE HELP WITH?</div>
                <h2>Choose the service<br /><em>you need.</em></h2>
              </div>
              <Link to="/services" className="text-link">Explore all services <ArrowUpRight size={18} /></Link>
            </div>
            <CategoryCards />
            <div className="section-help">
              Not sure which service you need?{' '}
              <Link to="/request-quote">Tell us about your job <ArrowRight size={16} /></Link>
            </div>
          </div>
        </section>

        <section className="section how-section" id="how-it-works">
          <div className="container">
            <div className="how-intro">
              <div className="eyebrow"><span className="eyebrow-line" /> HOW KUFIX WORKS</div>
              <h2>Find, compare,<br /><em>then book.</em></h2>
              <p>
                Review your options and manage each request from your dashboard.
              </p>
              <Link to="/professionals" className="btn btn-primary">Find a professional <ArrowUpRight size={18} /></Link>
            </div>
            <div className="steps-grid">
              <div className="step-card">
                <div className="step-number">01</div>
                <div className="step-icon"><Search size={28} /></div>
                <h3>Search by service</h3>
                <p>Choose a category and add your area to find professionals who work nearby.</p>
              </div>
              <div className="step-card">
                <div className="step-number">02</div>
                <div className="step-icon"><Users size={28} /></div>
                <h3>Compare profiles</h3>
                <p>Review services, experience and verification details before you get in touch.</p>
              </div>
              <div className="step-card">
                <div className="step-number">03</div>
                <div className="step-icon"><ClipboardCheck size={28} /></div>
                <h3>Send a request</h3>
                <p>Contact a professional and follow your booking status from your dashboard.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section professionals-section">
          <div className="container">
            <div className="section-top">
              <div>
                <div className="eyebrow"><span className="eyebrow-line" /> PROFESSIONALS IN ABUJA</div>
                <h2>Browse local<br /><em>professionals.</em></h2>
                <p className="section-subtext">
                  Compare profiles, service areas and experience before you choose.
                </p>
              </div>
              <Link to="/professionals" className="text-link">Browse professionals <ArrowUpRight size={18} /></Link>
            </div>
            <div className="providers-grid">
              {providers.slice(0, 3).map((provider) => (
                <ProviderCard key={provider.id} provider={provider} review={reviewFor(reviews, provider.id)} />
              ))}
            </div>
          </div>
        </section>

        <section className="trust-section">
          <div className="container trust-grid">
            <div className="trust-copy">
              <div className="eyebrow light-eyebrow"><span className="eyebrow-line" /> CLEAR INFORMATION, BETTER CHOICES</div>
              <h2>Choose with<br /><em>confidence.</em></h2>
              <p>
                Review the details that matter before you contact a professional or confirm a booking.
              </p>
              <div className="trust-points">
                <div>
                  <span><Check size={16} /></span>
                  <p><strong>Know who you&apos;re choosing</strong><small>View service details, coverage areas and verification status on each profile.</small></p>
                </div>
                <div>
                  <span><Check size={16} /></span>
                  <p><strong>Understand verification</strong><small>See which checks have been completed on each professional profile.</small></p>
                </div>
                <div>
                  <span><Check size={16} /></span>
                  <p><strong>Safe escrow payments</strong><small>Payments are held securely and only released when both parties confirm the job is done.</small></p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="provider-cta-section">
          <div className="container provider-cta">
            <div className="provider-cta-decor"><Wrench size={64} strokeWidth={1} /></div>
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> FOR SERVICE PROFESSIONALS</div>
              <h2>Grow your service<br /><em>business.</em></h2>
              <p>List your services, receive booking requests and share examples of your completed work.</p>
            </div>
            <Link to="/become-a-provider" className="btn btn-primary">Join as a provider <ArrowUpRight size={18} /></Link>
          </div>
        </section>

        <section className="final-cta">
          <div className="container final-inner">
            <h2>Have a specific job in mind?</h2>
            <p>Describe the work and request quotes from local professionals.</p>
            <div>
              <Link to="/request-quote" className="btn btn-white">Request a quote <ArrowRight size={18} /></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
