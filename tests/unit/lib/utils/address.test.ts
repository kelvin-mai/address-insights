import { describe, expect, it } from 'vitest';

import { joinLabel, splitLabel } from '@/lib/utils/address';

describe('joinLabel', () => {
  it('joins primary and secondary with a comma', () => {
    expect(
      joinLabel({ primary: '350 5th Ave', secondary: 'New York, NY' }),
    ).toBe('350 5th Ave, New York, NY');
  });

  it('omits a missing secondary', () => {
    expect(joinLabel({ primary: '350 5th Ave' })).toBe('350 5th Ave');
  });
});

describe('splitLabel', () => {
  it('splits a comma-separated label into primary and secondary', () => {
    expect(splitLabel('350 5th Ave, New York, NY')).toEqual({
      primary: '350 5th Ave',
      secondary: 'New York, NY',
    });
  });

  it('trims whitespace around each part', () => {
    expect(splitLabel('350 5th Ave,   New York,  NY')).toEqual({
      primary: '350 5th Ave',
      secondary: 'New York, NY',
    });
  });

  it('treats a label with no comma as primary-only', () => {
    expect(splitLabel('350 5th Ave')).toEqual({
      primary: '350 5th Ave',
      secondary: '',
    });
  });

  it('round-trips with joinLabel', () => {
    const original = {
      primary: '1 Ferry Building',
      secondary: 'San Francisco, CA',
    };
    expect(splitLabel(joinLabel(original))).toEqual(original);
  });
});
