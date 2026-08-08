'use client';

import * as React from 'react';

import { useLocalStorage } from '@/hooks/use-local-storage';
import { RECENT_SEARCHES_KEY, RECENT_SEARCHES_MAX } from '@/lib/constants';
import type { RecentSearch, RecentSearchInput } from '@/types/address';

/** Rounding coordinates before comparing means the same place doesn't stack up as separate entries. */
const coordKey = ({ lat, lon }: { lat: number; lon: number }) =>
  `${lat.toFixed(4)},${lon.toFixed(4)}`;

export const useRecentSearches = () => {
  const [entries, setEntries] = useLocalStorage<RecentSearch[]>(
    RECENT_SEARCHES_KEY,
    [],
  );

  const add = React.useCallback(
    (entry: RecentSearchInput) => {
      setEntries((prev) => {
        const key = coordKey(entry);
        return [
          { ...entry, ts: Date.now() },
          ...prev.filter((existing) => coordKey(existing) !== key),
        ].slice(0, RECENT_SEARCHES_MAX);
      });
    },
    [setEntries],
  );

  const remove = React.useCallback(
    (address: { lat: number; lon: number }) => {
      const key = coordKey(address);
      setEntries((prev) => prev.filter((entry) => coordKey(entry) !== key));
    },
    [setEntries],
  );

  const clear = React.useCallback(() => setEntries([]), [setEntries]);

  return { entries, add, remove, clear };
};
