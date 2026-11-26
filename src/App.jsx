import { useEffect } from 'react';
import { Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import DashboardSession from './components/dashboard-session.jsx';
import PwaRegister from './components/pwa-register.jsx';
import HomePage from './pages/home.jsx';
import ServicesPage, {
  AboutPage,
  BecomeProviderPage,
  PrivacyPage,
  TermsPage,
} from './pages/info.jsx';
import ProfessionalsPage from './pages/professionals.jsx';
import ProviderProfilePage from './pages/provider-profile.jsx';
import JobsPage from './pages/jobs.jsx';
import LoginPage from './pages/login.jsx';
import SignupPage from './pages/signup.jsx';
import RequestQuotePage from './pages/request-quote.jsx';
import ContactPage from './pages/contact.jsx';
import DashboardPage from './pages/dashboard.jsx';
import NotFoundPage from './pages/not-found.jsx';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      window.requestAnimationFrame(() => {
        document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
      });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

export default function App() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('t') || '';

  return (
    <>
      <PwaRegister />
      <ScrollToTop />
      <DashboardSession token={token} />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/become-a-provider" element={<BecomeProviderPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/professionals" element={<ProfessionalsPage />} />
        <Route path="/professionals/:id" element={<ProviderProfilePage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/request-quote" element={<RequestQuotePage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
