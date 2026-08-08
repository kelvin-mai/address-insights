import { describe, expect, it } from 'vitest';

import {
  decay,
  formatDistance,
  hasValidCoordinates,
  haversineDistance,
  walkMinutes,
} from '@/lib/utils/geo';

describe('hasValidCoordinates', () => {
  it('accepts coordinates within range', () => {
    expect(hasValidCoordinates({ lat: 40.7484, lon: -73.9857 })).toBe(true);
    expect(hasValidCoordinates({ lat: -90, lon: 180 })).toBe(true);
  });

  it('rejects out-of-range or non-finite coordinates', () => {
    expect(hasValidCoordinates({ lat: 91, lon: 0 })).toBe(false);
    expect(hasValidCoordinates({ lat: 0, lon: -181 })).toBe(false);
    expect(hasValidCoordinates({ lat: NaN, lon: 0 })).toBe(false);
    expect(hasValidCoordinates({ lat: 0, lon: Infinity })).toBe(false);
  });
});

describe('haversineDistance', () => {
  it('returns 0 for identical points', () => {
    expect(haversineDistance(40.7484, -73.9857, 40.7484, -73.9857)).toBe(0);
  });

  it('matches the known distance between two well-known coordinates', () => {
    // Empire State Building to the Statue of Liberty is ~8.2km.
    const meters = haversineDistance(40.7484, -73.9857, 40.6892, -74.0445);
    expect(meters).toBeGreaterThan(8_000);
    expect(meters).toBeLessThan(8_500);
  });

  it('is symmetric', () => {
    const a = haversineDistance(40.7484, -73.9857, 40.6892, -74.0445);
    const b = haversineDistance(40.6892, -74.0445, 40.7484, -73.9857);
    expect(a).toBeCloseTo(b, 6);
  });
});

describe('formatDistance', () => {
  it('formats short distances in feet, rounded to the nearest 10', () => {
    expect(formatDistance(30)).toBe('100 ft'); // 30m ≈ 98.4ft -> rounds to 100
    expect(formatDistance(3)).toBe('10 ft');
  });

  it('formats long distances in miles', () => {
    expect(formatDistance(1609.34)).toBe('1.0 mi');
    expect(formatDistance(16_093.4)).toBe('10 mi');
  });
});

describe('walkMinutes', () => {
  it('is always at least 1 minute', () => {
    expect(walkMinutes(0)).toBe(1);
    expect(walkMinutes(1)).toBe(1);
  });

  it('scales at roughly 80 meters per minute', () => {
    expect(walkMinutes(800)).toBe(10);
  });
});

describe('decay', () => {
  it('is 1 at zero distance', () => {
    expect(decay(0, 1000)).toBe(1);
  });

  it('is 0 at or beyond the max distance', () => {
    expect(decay(1000, 1000)).toBe(0);
    expect(decay(1500, 1000)).toBe(0);
  });

  it('falls off smoothly in between', () => {
    const half = decay(500, 1000);
    expect(half).toBeGreaterThan(0);
    expect(half).toBeLessThan(1);
    // Quadratic falloff: nearer amenities are worth disproportionately more.
    expect(decay(250, 1000)).toBeGreaterThan(decay(750, 1000));
  });
});
