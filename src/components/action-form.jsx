import { useState } from 'react';
import { api } from '../lib/api.js';

const MAX_UPLOAD_SIZE = 5 * 1024 * 1024;

export default function ActionForm({
  endpoint,
  method = 'POST',
  fields = {},
  children,
  className = '',
  buttonText,
  onSuccess,
  onError,
  multipart = false,
  disabled = false,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const files = Array.from(form.querySelectorAll('input[type="file"]'))
      .flatMap((input) => Array.from(input.files || []));
    if (files.some((file) => file.size > MAX_UPLOAD_SIZE)) {
      setError('Files must be 5 MB or smaller.');
      return;
    }

    const formData = new FormData(form);
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined && value !== null) formData.set(key, String(value));
    }

    setBusy(true);
    setError('');
    try {
      const payload = multipart ? formData : Object.fromEntries(formData.entries());
      if (!multipart) {
        const repeated = [...formData.keys()].filter((key, index, keys) => keys.indexOf(key) !== index);
        for (const key of repeated) payload[key] = formData.getAll(key);
      }
      const result = await api(endpoint, { method, body: payload });
      if (onSuccess) await onSuccess(result);
      if (!multipart) form.reset();
    } catch (err) {
      const message = err.message || 'Unable to complete this action';
      setError(message);
      if (onError) onError(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className={className} encType={multipart ? 'multipart/form-data' : undefined}>
      {error && <div className="alert alert-error">{error}</div>}
      {children}
      {buttonText && (
        <button className="ws-btn ws-btn-primary" type="submit" disabled={busy || disabled}>
          {busy ? 'Please wait…' : buttonText}
        </button>
      )}
    </form>
  );
}
