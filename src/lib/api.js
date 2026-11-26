const configuredOrigin = String(import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

function storedToken() {
  try {
    return (
      window.localStorage.getItem('kufix_token') ||
      window.sessionStorage.getItem('kufix_token') ||
      ''
    );
  } catch {
    return '';
  }
}

export function getSessionToken() {
  const fromUrl = new URLSearchParams(window.location.search).get('t');
  return fromUrl || storedToken();
}

export function rememberSessionToken(token) {
  if (!token) return;
  try {
    window.localStorage.setItem('kufix_token', token);
    window.sessionStorage.setItem('kufix_token', token);
  } catch {
    // Storage can be blocked by the browser; the cookie session still works.
  }
}

export function forgetSessionToken() {
  try {
    window.localStorage.removeItem('kufix_token');
    window.sessionStorage.removeItem('kufix_token');
  } catch {
    // Ignore storage failures.
  }
}

export function withToken(path) {
  const token = getSessionToken();
  if (!token) return path;
  if (/([?&])t=/.test(path)) return path;
  return `${path}${path.includes('?') ? '&' : '?'}t=${encodeURIComponent(token)}`;
}

export function apiUrl(path) {
  return `${configuredOrigin}${withToken(path)}`;
}

export async function api(path, options = {}) {
  const { method = 'GET', body, headers = {}, signal } = options;
  const requestHeaders = { ...headers };
  let payload;

  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const response = await fetch(apiUrl(path), {
    method,
    headers: requestHeaders,
    body: payload,
    credentials: 'include',
    signal,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => ({}))
    : await response.text().catch(() => '');

  if (!response.ok) {
    const message =
      typeof data === 'string'
        ? data
        : data?.error || data?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    if (response.status === 401) forgetSessionToken();
    throw error;
  }

  return data;
}

export function documentUrl(path) {
  return `${configuredOrigin}${withToken(path)}`;
}

export const API_ORIGIN = configuredOrigin || window.location.origin;
