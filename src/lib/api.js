const configuredOrigin = String(import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function apiUrl(path) {
  return `${configuredOrigin}${path}`;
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
    throw error;
  }

  return data;
}

export function documentUrl(path) {
  return `${configuredOrigin}${path}`;
}

export const API_ORIGIN = configuredOrigin || window.location.origin;
