const SESSION_TOKEN_KEY = 'kufix_session_token';

export function readSessionToken() {
  try {
    return window.sessionStorage.getItem(SESSION_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function saveSessionToken(token) {
  try {
    if (token) window.sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    else window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
  } catch {
    // Storage is optional; the session cookie remains the primary credential.
  }
}
