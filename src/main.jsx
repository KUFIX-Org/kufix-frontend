import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './lib/auth.jsx';
import './styles/globals.css';
import './styles/kufix.css';
import './styles/dashboard.css';
import './styles/community.css';
import './styles/home.css';

for (const storageName of ['localStorage', 'sessionStorage']) {
  try {
    window[storageName].removeItem('kufix_token');
  } catch {
    // Browser storage is optional; authenticated requests use the session cookie.
  }
}

const currentUrl = new URL(window.location.href);
if (currentUrl.searchParams.has('t')) {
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
