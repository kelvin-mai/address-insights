import { describe, expect, it } from 'vitest';

import { classifyTags, formatAmenityLabel } from '@/lib/amenity/taxonomy';

describe('classifyTags', () => {
  it('returns "other" when there are no tags', () => {
    expect(classifyTags(undefined)).toEqual({
      category: 'other',
      kind: 'other',
    });
  });

  it('returns "other" for tags it does not recognize', () => {
    expect(classifyTags({ amenity: 'bench' })).toEqual({
      category: 'other',
      kind: 'other',
    });
  });

  it('classifies transit from public_transport, railway, or highway', () => {
    expect(classifyTags({ public_transport: 'platform' })).toEqual({
      category: 'transit',
      kind: 'platform',
    });
    expect(classifyTags({ railway: 'subway_entrance' })).toEqual({
      category: 'transit',
      kind: 'subway_entrance',
    });
    expect(classifyTags({ highway: 'bus_stop' })).toEqual({
      category: 'transit',
      kind: 'bus_stop',
    });
  });

  it('classifies grocery from specific shop values', () => {
    expect(classifyTags({ shop: 'supermarket' })).toEqual({
      category: 'grocery',
      kind: 'supermarket',
    });
    expect(classifyTags({ shop: 'bakery' })).toEqual({
      category: 'grocery',
      kind: 'bakery',
    });
  });

  it('classifies dining from amenity values', () => {
    expect(classifyTags({ amenity: 'restaurant' })).toEqual({
      category: 'dining',
      kind: 'restaurant',
    });
  });

  it('classifies parks from amenity=gym or leisure values', () => {
    expect(classifyTags({ amenity: 'gym' })).toEqual({
      category: 'parks',
      kind: 'gym',
    });
    expect(classifyTags({ leisure: 'park' })).toEqual({
      category: 'parks',
      kind: 'park',
    });
  });

  it('classifies health from amenity values or shop=chemist', () => {
    expect(classifyTags({ amenity: 'pharmacy' })).toEqual({
      category: 'health',
      kind: 'pharmacy',
    });
    expect(classifyTags({ shop: 'chemist' })).toEqual({
      category: 'health',
      kind: 'chemist',
    });
  });

  it('classifies education from amenity values', () => {
    expect(classifyTags({ amenity: 'school' })).toEqual({
      category: 'education',
      kind: 'school',
    });
  });

  it('classifies services from amenity values', () => {
    expect(classifyTags({ amenity: 'atm' })).toEqual({
      category: 'services',
      kind: 'atm',
    });
  });

  it('classifies entertainment from amenity values', () => {
    expect(classifyTags({ amenity: 'library' })).toEqual({
      category: 'entertainment',
      kind: 'library',
    });
  });

  it('falls back to shopping for any other shop=* value', () => {
    expect(classifyTags({ shop: 'hairdresser' })).toEqual({
      category: 'shopping',
      kind: 'hairdresser',
    });
  });

  it('classifies grocery before the shopping catch-all when both could match', () => {
    // A supermarket has shop=supermarket, which grocery claims first even
    // though the bare `shop` catch-all (shopping) would also match it.
    expect(classifyTags({ shop: 'supermarket' }).category).toBe('grocery');
  });
});

describe('formatAmenityLabel', () => {
  it('title-cases a single word', () => {
    expect(formatAmenityLabel('bakery')).toBe('Bakery');
  });

  it('splits on underscores and title-cases each word', () => {
    expect(formatAmenityLabel('fast_food')).toBe('Fast Food');
    expect(formatAmenityLabel('bus_stop')).toBe('Bus Stop');
  });
});
