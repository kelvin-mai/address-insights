'use client';

import * as React from 'react';

import { useRecentSearches } from '@/hooks/use-recent-searches';
import type { RecentSearchInput } from '@/types/address';

/**
 * Records the current address into recent searches once per distinct view.
 * Call from a client component that's already rendering the viewed address
 * (e.g. the insights page's explorer) — records on *viewing*, not on the
 * search-bar click, so any route into /insights (a shared link, the
 * homepage's example badges) populates history too, with no separate
 * callback needed at each entry point.
 */
export const useRecordRecentSearch = ({
  label,
  lat,
  lon,
  primary,
  secondary,
  osmId,
}: RecentSearchInput) => {
  const { add } = useRecentSearches();

  React.useEffect(() => {
    add({ label, lat, lon, primary, secondary, osmId });
  }, [add, label, lat, lon, primary, secondary, osmId]);
};
