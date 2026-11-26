import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, ClipboardList, HeartHandshake, ShieldCheck, Sparkles, UserRoundCheck } from 'lucide-react';
import { CategoryCards, Footer, Header, PageBanner } from '../components/site.jsx';

export default function ServicesPage() {
  return (
    <>
      <Header />
      <main>
        <PageBanner
          eyebrow="SERVICES FOR EVERYDAY LIFE"
          title="The help you need, all in one place."
          description="Explore local professionals for home repairs, maintenance, cleaning and more. Start with services loaded from the KUFIX database."
        />
        <section className="content-section">
          <div className="container">
            <CategoryCards />
            <div style={{ marginTop: 52, padding: 32, background: '#f4f8f6', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
              <div>
                <h2 style={{ fontSize: 24, color: '#102b3b', margin: '0 0 8px' }}>Not sure where to start?</h2>
                <p style={{ fontSize: 13, color: '#70828a', margin: 0 }}>Describe the work and let relevant professionals respond with quotations.</p>
              </div>
              <Link className="btn btn-primary" to="/request-quote">Request a quote <ArrowRight size={17} /></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export function AboutPage() {
  return (
    <>
      <Header />
      <main>
        <PageBanner
          eyebrow="ABOUT KUFIX"
          title="Making everyday help feel easier."
          description="We’re building a better way to connect people with local service professionals, starting in Abuja."
        />
        <section className="content-section">
          <div className="container">
            <div className="prose">
              <h2>Who we are</h2>
              <p>KUFIX is a Nigerian technology platform built to make finding and hiring local service professionals simpler and more convenient. We believe that finding an electrician, plumber, AC technician, cleaner or carpenter should not be unnecessarily stressful.</p>
              <p>Our marketplace helps customers discover professionals, understand their profiles, request quotations and manage bookings. It also gives skilled people a place to showcase their work and grow their businesses.</p>
              <h2>Our mission</h2>
              <p>To make professional local services more accessible, convenient and trustworthy across Nigeria.</p>
              <h2>Our vision</h2>
              <p>To become one of Africa’s most trusted platforms for discovering, booking and managing local services.</p>
            </div>
            <div className="info-grid" style={{ marginTop: 45 }}>
              <div className="info-card"><ShieldCheck size={27} /><h3>Trust with clarity</h3><p>We communicate what has and has not been checked so you can make informed choices.</p></div>
              <div className="info-card"><HeartHandshake size={27} /><h3>Built for both sides</h3><p>Better service discovery for customers and better visibility for professionals.</p></div>
              <div className="info-card"><Sparkles size={27} /><h3>Starting local</h3><p>We’re beginning in Abuja and building thoughtfully for a wider Nigeria.</p></div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export function BecomeProviderPage() {
  return (
    <>
      <Header />
      <main>
        <PageBanner
          eyebrow="GROW WITH KUFIX"
          title="Your next customer is looking for your skills."
          description="Build your professional digital presence, showcase verified completed projects, and manage client bookings from one powerful workspace."
        />
        <section className="content-section">
          <div className="container">
            <div className="info-grid">
              <div className="info-card"><UserRoundCheck size={29} /><h3>Create your profile</h3><p>List your primary and secondary trade services, experience, certifications, and coverage areas.</p></div>
              <div className="info-card"><ClipboardList size={29} /><h3>Receive requests</h3><p>Review client quote requests, submit customized pricing, or receive direct job bookings with escrow-backed protection.</p></div>
              <div className="info-card"><BriefcaseBusiness size={29} /><h3>Build your business</h3><p>Publish photos of completed work, collect verified client reviews, earn trust badges, and scale your income.</p></div>
            </div>
            <div style={{ marginTop: 47, padding: 39, borderRadius: 12, background: '#0c2736', color: 'white', textAlign: 'center' }}>
              <h2 style={{ fontSize: 31, letterSpacing: '-1px', margin: '0 0 10px' }}>Ready to show what you do best?</h2>
              <p style={{ color: '#b1c5c7', fontSize: 14, margin: '0 0 24px' }}>Creating a service provider profile is free. Start connecting with local clients today.</p>
              <Link to="/signup?role=provider" className="btn btn-primary">Join as a provider <ArrowUpRight size={18} /></Link>
            </div>
            <p className="sample-note" style={{ marginTop: 22 }}>
              All professional profiles are eligible for document verification and credential review to earn the verified trust badge.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export function PrivacyPage() {
  return (
    <>
      <Header />
      <main>
        <PageBanner eyebrow="YOUR DATA MATTERS" title="Privacy policy" description="How KUFIX handles, protects, and respects the personal information you share with us." />
        <section className="content-section">
          <div className="container prose">
            <p>At KUFIX, we take data protection and user privacy seriously. This Privacy Policy describes how we collect, process, and safeguard your personal data in accordance with the Nigeria Data Protection Act (NDPA) and global industry standards.</p>
            <h2>Information we collect</h2>
            <p>When you create an account, we collect your name, email address, telephone number, and operating location. For service providers, we also collect trade classifications, service descriptions, portfolio images, and government-issued identification documents submitted for verification purposes.</p>
            <h2>How we use your information</h2>
            <p>We process personal information to provide marketplace services, facilitate direct communications between clients and professionals, secure escrow transactions, verify professional credentials, and provide responsive customer support.</p>
            <h2>Security and document retention</h2>
            <p>All account passwords are encrypted using one-way scrypt key derivation. Verification documents are stored in secure private storage accessible exclusively to authorized compliance personnel for identity review.</p>
            <h2>Your rights and account management</h2>
            <p>You maintain full control over your personal information. You can edit your profile, service offerings, and contact details directly through your KUFIX Dashboard or contact our data protection officer via the Contact Us page.</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export function TermsPage() {
  return (
    <>
      <Header />
      <main>
        <PageBanner eyebrow="USING KUFIX" title="Terms of use" description="A clear, professional guide to using the KUFIX platform." />
        <section className="content-section">
          <div className="container prose">
            <p>Welcome to KUFIX. These terms govern your access to and use of our local services marketplace and related tools.</p>
            <h2>About the platform</h2>
            <p>KUFIX connects clients who need everyday services with independent skilled professionals and businesses across Nigeria. Service providers are independent contractors, not employees of KUFIX.</p>
            <h2>Accounts and conduct</h2>
            <p>Users must provide accurate, lawful information, maintain the confidentiality of their login credentials, and act respectfully. Unlawful conduct, fraud, harassment, or uploading deceptive documents will result in immediate suspension or termination of the account.</p>
            <h2>Verification system</h2>
            <p>Verification badges confirm that specific administrative reviews and document checks have been performed. Badges signify completed administrative checks and do not constitute an absolute guarantee of specific workmanship outcomes.</p>
            <h2>Quotations, bookings and escrow</h2>
            <p>Customers and service providers agree on job specifications, schedules, and costs through our quotation and booking system. When payments are held in escrow, funds are secured until both parties confirm that the job has been completed satisfactorily.</p>
            <h2>Reviews and community feedback</h2>
            <p>Genuine client reviews can be submitted following completed bookings. KUFIX reserves the right to remove abusive, fraudulent, or defamatory content upon review.</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
