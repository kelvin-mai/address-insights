import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DRIVE_RESULT_CAP, WALK_RESULT_CAP } from '@/lib/constants';
import type { OverpassElement, OverpassResponse } from '@/types/openstreetmap';

// unstable_cache requires Next's server runtime; bypass it entirely so
// searchAmenities always executes fresh against the mocked fetch below.
vi.mock('next/cache', () => ({
  unstable_cache: (fn: (...args: unknown[]) => unknown) => fn,
}));

// The retry path awaits a real 600ms `sleep` between attempts — stub it so
// retry tests run instantly instead of adding real wall-clock delay.
vi.mock('@/lib/utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/utils')>();
  return { ...actual, sleep: vi.fn().mockResolvedValue(undefined) };
});

const jsonResponse = (body: OverpassResponse, status = 200) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }) as Response;

const CENTER = { lat: 40.7484, lon: -73.9857 };

const node = (
  id: number,
  tags: Record<string, string>,
  offsetDeg = 0,
): OverpassElement => ({
  type: 'node',
  id,
  lat: CENTER.lat + offsetDeg,
  lon: CENTER.lon,
  tags,
});

describe('searchAmenities', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('classifies elements, drops unclassifiable ones, dedupes by osm id, and sorts by distance', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({
        elements: [
          node(2, { amenity: 'restaurant', name: 'Far Diner' }, 0.02),
          node(1, { amenity: 'cafe', name: 'Close Cafe' }, 0),
          node(1, { amenity: 'cafe', name: 'Close Cafe' }, 0), // duplicate osm id
          node(3, { amenity: 'bench' }), // unclassifiable -> dropped
          { type: 'way', id: 4, tags: { shop: 'bakery' } }, // no lat/lon/center -> dropped
        ],
      }),
    );

    const { searchAmenities } = await import('@/services/overpass');
    const results = await searchAmenities(CENTER.lat, CENTER.lon);

    expect(results.map((r) => r.osmId)).toEqual(['node/1', 'node/2']);
    expect(results[0].category).toBe('dining');
    expect(results[0].kind).toBe('cafe');
    expect(results[0].distance).toBeLessThan(results[1].distance);
    expect(fetch).toHaveBeenCalledTimes(1);
    // Caching happens above this layer now, not on the raw Overpass fetch.
    expect(vi.mocked(fetch).mock.calls[0][1]).toMatchObject({
      cache: 'no-store',
    });
  });

  it('caps within-walk and beyond-walk results independently', async () => {
    const withinWalk = Array.from({ length: WALK_RESULT_CAP + 10 }, (_, i) =>
      node(i, { amenity: 'restaurant' }, 0),
    );
    const beyondWalk = Array.from({ length: DRIVE_RESULT_CAP + 10 }, (_, i) =>
      node(100_000 + i, { amenity: 'restaurant' }, 0.02),
    );

    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ elements: [...withinWalk, ...beyondWalk] }),
    );

    const { searchAmenities } = await import('@/services/overpass');
    const results = await searchAmenities(CENTER.lat, CENTER.lon);

    expect(results).toHaveLength(WALK_RESULT_CAP + DRIVE_RESULT_CAP);
  });

  it('retries the same mirror once on a 429 before succeeding', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ elements: [] }, 429))
      .mockResolvedValueOnce(
        jsonResponse({ elements: [node(1, { amenity: 'cafe' })] }),
      );

    const { searchAmenities } = await import('@/services/overpass');
    const results = await searchAmenities(CENTER.lat, CENTER.lon);

    expect(results).toHaveLength(1);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('treats a 200 response with `remark` as a partial failure and retries', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(
        jsonResponse({ elements: [], remark: 'runtime error: timeout' }),
      )
      .mockResolvedValueOnce(
        jsonResponse({ elements: [node(1, { amenity: 'cafe' })] }),
      );

    const { searchAmenities } = await import('@/services/overpass');
    const results = await searchAmenities(CENTER.lat, CENTER.lon);

    expect(results).toHaveLength(1);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('falls through to the next mirror when one is unreachable', async () => {
    vi.mocked(fetch)
      .mockRejectedValueOnce(new Error('network error'))
      .mockRejectedValueOnce(new Error('network error'))
      .mockResolvedValueOnce(
        jsonResponse({ elements: [node(1, { amenity: 'cafe' })] }),
      );

    const { searchAmenities } = await import('@/services/overpass');
    const results = await searchAmenities(CENTER.lat, CENTER.lon);

    expect(results).toHaveLength(1);
  });

  it('throws when every mirror fails', async () => {
    vi.mocked(fetch).mockRejectedValue(new Error('network error'));

    const { searchAmenities } = await import('@/services/overpass');
    await expect(searchAmenities(CENTER.lat, CENTER.lon)).rejects.toThrow();
    expect(vi.mocked(fetch).mock.calls.length).toBeGreaterThan(1);
  });
});
