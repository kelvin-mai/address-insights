'use client';

import * as React from 'react';

const EVENT = 'local-storage-change';

const readValue = <T>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

/**
 * Persists a JSON-serializable value to localStorage, kept in sync across
 * every hook instance for the same key (same tab via a custom event, other
 * tabs via the native `storage` event). Starts at `fallback` on both server
 * and initial client render, then syncs from localStorage in an effect —
 * reading synchronously during render would mismatch the server-rendered
 * HTML and trigger a hydration error.
 */
export const useLocalStorage = <T>(
  key: string,
  fallback: T,
): [T, (value: T | ((prev: T) => T)) => void, () => void] => {
  const fallbackRef = React.useRef(fallback);
  const [value, setValueState] = React.useState<T>(fallback);

  const sync = React.useCallback(() => {
    setValueState(readValue(key, fallbackRef.current));
  }, [key]);

  React.useEffect(() => {
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener(EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(EVENT, sync);
    };
  }, [sync]);

  const setValue = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      setValueState((prev) => {
        const resolved = next instanceof Function ? next(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
          window.dispatchEvent(new Event(EVENT));
        } catch {
          // Storage full or unavailable (e.g. private browsing) — the
          // in-memory value still updates, it just won't persist.
        }
        return resolved;
      });
    },
    [key],
  );

  const remove = React.useCallback(() => {
    try {
      window.localStorage.removeItem(key);
      window.dispatchEvent(new Event(EVENT));
    } catch {
      // ignore
    }
    setValueState(fallbackRef.current);
  }, [key]);

  return [value, setValue, remove];
};
