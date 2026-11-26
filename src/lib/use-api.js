import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

export function useApi(path, options = {}) {
  const { immediate = true, deps = [] } = options;
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(immediate);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api(path);
      setData(result);
      setError('');
      return result;
    } catch (err) {
      setError(err.message || 'Unable to load data');
      return null;
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    if (immediate) load();
  }, [load, immediate, ...deps]);

  return { data, error, loading, reload: load, setData };
}
