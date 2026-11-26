import { useState } from 'react';
import { Footer, Header, PageBanner } from '../components/site.jsx';
import ActionForm from '../components/action-form.jsx';
import { useAuth } from '../lib/auth.jsx';

export default function ContactPage() {
  const { user } = useAuth();
  const [sent, setSent] = useState(false);
  const params = new URLSearchParams(window.location.search);
  const queryError = params.get('error');

  return (
    <>
      <Header />
      <main>
        <PageBanner
          eyebrow="WE’RE HERE TO HELP"
          title="Let’s talk."
          description="Questions, feedback or an issue to report? Send us a message and our team will review it."
        />
        <section className="content-section" style={{ background: '#f8faf9' }}>
          <div className="container">
            <div className="form-card">
              <h1>Send a message</h1>
              <p>Share what’s on your mind using the form below.</p>
              {sent && <div className="alert alert-success">Message sent. Our team will review it.</div>}
              {queryError && <div className="alert alert-error">{queryError}</div>}
              <ActionForm
                endpoint="/api/support"
                className="form-stack"
                buttonText="Send message →"
                onSuccess={() => setSent(true)}
              >
                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="name">Full name *</label>
                    <input id="name" name="name" defaultValue={user?.name || ''} required />
                  </div>
                  <div className="form-field">
                    <label htmlFor="email">Email address *</label>
                    <input id="email" name="email" type="email" defaultValue={user?.email || ''} required />
                  </div>
                </div>
                <div className="form-field">
                  <label htmlFor="phone">Phone number (optional)</label>
                  <input id="phone" name="phone" type="tel" defaultValue={user?.phone || ''} />
                </div>
                <div className="form-field">
                  <label htmlFor="subject">Subject *</label>
                  <select id="subject" name="subject" required defaultValue="">
                    <option value="" disabled>Choose a topic</option>
                    <option>General enquiry</option>
                    <option>Booking help</option>
                    <option>Report a provider</option>
                    <option>Complaint</option>
                    <option>Account support</option>
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="message">Your message *</label>
                  <textarea id="message" name="message" placeholder="How can we help?" required />
                </div>
              </ActionForm>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
