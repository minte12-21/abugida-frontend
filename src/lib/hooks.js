'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api';
import { useSocketEvents } from './socket';

// Module-level cache: screens show the last known data instantly (no blank "loading" flash
// when you move between tabs) and refresh silently in the background.
const cache = new Map();
export function clearQueryCache() {
  cache.clear();
}
export function prefetch(paths) {
  for (const p of paths) {
    api(p, { quiet: true })
      .then((d) => cache.set(p, d))
      .catch(() => {});
  }
}

export function useQuery(path, { events = [], enabled = true } = {}) {
  const [data, setDataRaw] = useState(() => (path && cache.has(path) ? cache.get(path) : null));
  const [loading, setLoading] = useState(() => !!(enabled && path && !cache.has(path)));
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState(null);
  const pathRef = useRef(path);
  pathRef.current = path;
  const timer = useRef(null);
  const mounted = useRef(false);

  const load = useCallback(async (silent) => {
    const p = pathRef.current;
    if (!p) return;
    const hit = cache.has(p);
    if (!silent && !hit) setLoading(true);
    setFetching(true);
    try {
      const d = await api(p, { quiet: silent || hit });
      cache.set(p, d);
      if (mounted.current && p === pathRef.current) {
        setDataRaw(d);
        setError(null);
      }
    } catch (e) {
      if (mounted.current) setError(e);
    } finally {
      if (mounted.current) {
        setLoading(false);
        setFetching(false);
      }
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (enabled && path) {
      if (cache.has(path)) {
        setDataRaw(cache.get(path));
        setLoading(false);
      }
      load(false);
    } else setLoading(false);
  }, [path, enabled, load]);

  useSocketEvents([...events, 'connect'], () => {
    if (!enabled || !pathRef.current) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => load(true), 150);
  });

  const setData = useCallback((d) => {
    setDataRaw((prev) => {
      const next = typeof d === 'function' ? d(prev) : d;
      if (pathRef.current) cache.set(pathRef.current, next);
      return next;
    });
  }, []);

  return { data, loading, fetching, error, reload: () => load(true), setData };
}
