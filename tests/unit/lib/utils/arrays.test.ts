import { describe, expect, it } from 'vitest';

import { first } from '@/lib/utils/arrays';

describe('first', () => {
  it('returns a plain string unchanged', () => {
    expect(first('hello')).toBe('hello');
  });

  it('returns the first element of an array', () => {
    expect(first(['a', 'b', 'c'])).toBe('a');
  });

  it('returns undefined for an empty array', () => {
    expect(first([])).toBeUndefined();
  });

  it('returns undefined when given undefined', () => {
    expect(first(undefined)).toBeUndefined();
  });
});
