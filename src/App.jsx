import { useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import DashboardSession from './components/dashboard-session.jsx';
import PwaRegister from './components/pwa-register.jsx';
import { useAuth } from './lib/auth.jsx';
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

function SessionGateLoader({ message = 'Checking your secure session.' }) {
  return (
    <main className="ws-recovery">
      <div className="ws-recovery-card">
        <span className="ws-recovery-spinner" />
        <h1>Opening KUFIX…</h1>
        <p>{message}</p>
      </div>
    </main>
  );
}

function GuestOnlyRoute() {
  const { user, loading } = useAuth();
  if (loading) return <SessionGateLoader />;
  if (user) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

function ProtectedRoute({ hasToken }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading || (hasToken && !user)) {
    return <SessionGateLoader message="Signing you in to your workspace." />;
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <Outlet />;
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
        {/* Guest-only: Landing & Marketing + Auth (logging) pages */}
        <Route element={<GuestOnlyRoute />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/become-a-provider" element={<BecomeProviderPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Route>

        {/* Internal Application (Auth-required) */}
        <Route element={<ProtectedRoute hasToken={Boolean(token)} />}>
          <Route path="/dashboard" element={<DashboardPage />} />
        </Route>

        {/* Shared Marketplace Discovery (chrome adapts to auth state) */}
        <Route path="/professionals" element={<ProfessionalsPage />} />
        <Route path="/professionals/:id" element={<ProviderProfilePage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/request-quote" element={<RequestQuotePage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
