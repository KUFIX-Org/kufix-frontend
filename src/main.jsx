import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './lib/auth.jsx';
import { saveSessionToken } from './lib/session-token.js';
import './styles/globals.css';
import './styles/kufix.css';
import './styles/dashboard.css';
import './styles/community.css';
import './styles/home.css';
import './styles/components.css';

for (const storageName of ['localStorage', 'sessionStorage']) {
  try {
    window[storageName].removeItem('kufix_token');
  } catch {
    // Browser storage is optional; authenticated requests use the session cookie.
  }
}

const currentUrl = new URL(window.location.href);
const handoffToken = currentUrl.searchParams.get('t');
if (handoffToken) {
  // The backend can hand off a signed session token in the URL when the
  // frontend and backend are on different domains. Keep it for AuthProvider
  // so it can restore the session cookie, then remove it from the address bar.
  saveSessionToken(handoffToken);
  currentUrl.searchParams.delete('t');
  window.history.replaceState(
    window.history.state,
    '',
    `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
