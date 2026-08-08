// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { useRecentSearches } from '@/hooks/use-recent-searches';
import { RECENT_SEARCHES_MAX } from '@/lib/constants';

describe('useRecentSearches', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts empty', () => {
    const { result } = renderHook(() => useRecentSearches());
    expect(result.current.entries).toEqual([]);
  });

  it('adds an entry to the front, stamped with the current time', () => {
    const { result } = renderHook(() => useRecentSearches());
    act(() => {
      result.current.add({ label: 'A', lat: 1, lon: 2 });
    });

    expect(result.current.entries).toHaveLength(1);
    expect(result.current.entries[0]).toMatchObject({
      label: 'A',
      lat: 1,
      lon: 2,
    });
    expect(result.current.entries[0].ts).toEqual(expect.any(Number));
  });

  it('de-dupes the same coordinates, moving the newer entry to the front', () => {
    const { result } = renderHook(() => useRecentSearches());
    act(() => {
      result.current.add({ label: 'A', lat: 1.00001, lon: 2.00001 });
    });
    act(() => {
      result.current.add({ label: 'B', lat: 40, lon: -70 });
    });
    act(() => {
      // Rounds to the same coordinate key as the first entry.
      result.current.add({ label: 'A again', lat: 1.00002, lon: 2.00002 });
    });

    expect(result.current.entries).toHaveLength(2);
    expect(result.current.entries[0].label).toBe('A again');
    expect(result.current.entries[1].label).toBe('B');
  });

  it('removes an entry by coordinates', () => {
    const { result } = renderHook(() => useRecentSearches());
    act(() => {
      result.current.add({ label: 'A', lat: 1, lon: 2 });
    });
    act(() => {
      result.current.remove({ lat: 1, lon: 2 });
    });
    expect(result.current.entries).toEqual([]);
  });

  it('clears all entries', () => {
    const { result } = renderHook(() => useRecentSearches());
    act(() => {
      result.current.add({ label: 'A', lat: 1, lon: 2 });
      result.current.add({ label: 'B', lat: 3, lon: 4 });
    });
    act(() => {
      result.current.clear();
    });
    expect(result.current.entries).toEqual([]);
  });

  it(`caps at ${RECENT_SEARCHES_MAX} entries, dropping the oldest`, () => {
    const { result } = renderHook(() => useRecentSearches());
    act(() => {
      for (let i = 0; i < RECENT_SEARCHES_MAX + 5; i++) {
        result.current.add({ label: `entry-${i}`, lat: i, lon: i });
      }
    });

    expect(result.current.entries).toHaveLength(RECENT_SEARCHES_MAX);
    // Most recently added (highest i) stays at the front.
    expect(result.current.entries[0].label).toBe(
      `entry-${RECENT_SEARCHES_MAX + 4}`,
    );
  });
});
