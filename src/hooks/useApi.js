import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * useApi — generic data-fetching hook.
 *
 * @param {Function} apiFn   Service function to call, e.g. () => usersApi.list({page:1})
 * @param {Array}    deps    Re-fetch when these change (default: run once on mount)
 * @param {Object}   opts    { immediate: true } — set false to call manually via `execute()`
 *
 * Returns { data, loading, error, execute, reset }
 */
export function useApi(apiFn, deps = [], { immediate = true } = {}) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error,   setError]   = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await (args.length ? apiFn(...args) : apiFn());
      if (mountedRef.current) setData(result);
      return result;
    } catch (err) {
      if (mountedRef.current) setError(err.message || 'An error occurred');
      throw err;
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (immediate) execute();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [execute]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, execute, reset };
}
