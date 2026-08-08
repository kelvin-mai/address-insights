import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { timeAgo } from '@/lib/utils/time';

describe('timeAgo', () => {
  const now = new Date('2026-08-08T12:00:00Z').getTime();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('reports "just now" for timestamps under a minute old', () => {
    expect(timeAgo(now - 30_000)).toBe('just now');
  });

  it('reports minutes for timestamps under an hour old', () => {
    expect(timeAgo(now - 5 * 60_000)).toBe('5m ago');
  });

  it('reports hours for timestamps under a day old', () => {
    expect(timeAgo(now - 3 * 60 * 60_000)).toBe('3h ago');
  });

  it('reports days for older timestamps', () => {
    expect(timeAgo(now - 2 * 24 * 60 * 60_000)).toBe('2d ago');
  });
});
