import { readSessionToken } from './session-token.js';

const configuredOrigin = String(import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function apiUrl(path) {
  return `${configuredOrigin}${path}`;
}

const SESSION_ENDPOINTS = ['/api/auth/login', '/api/auth/register', '/api/auth/session', '/api/auth/logout'];

async function request(path, options, retried) {
  const { method = 'GET', body, headers = {}, signal } = options;
  const requestHeaders = { ...headers };
  // The backend accepts the session cookie OR a Bearer token. Sending both
  // keeps requests authenticated when a browser drops or rejects the cookie.
  const token = readSessionToken();
  if (token && !requestHeaders.Authorization && !requestHeaders.authorization) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }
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
    // A stale cookie takes precedence over the Bearer token on the backend.
    // If it causes a 401, re-establish the cookie from the stored token and
    // retry the request once so the dashboard never shows a stale auth error.
    if (
      !retried &&
      response.status === 401 &&
      token &&
      !SESSION_ENDPOINTS.includes(path)
    ) {
      try {
        await request('/api/auth/session', { method: 'POST', body: { t: token } }, true);
        return request(path, options, true);
      } catch {
        // Fall through and report the original error.
      }
    }

    const message =
      typeof data === 'string'
        ? data
        : data?.error || data?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export async function api(path, options = {}) {
  return request(path, options, false);
}

export function documentUrl(path) {
  return `${configuredOrigin}${path}`;
}

export const API_ORIGIN = configuredOrigin || window.location.origin;
