import { describe, expect, it } from 'vitest';

import {
  buildBreakdown,
  driveScore,
  urbanIndex,
  walkScore,
  WALK_OPTIONS,
} from '@/lib/amenity/scoring';
import { CATEGORY_ORDER } from '@/lib/amenity/taxonomy';
import type { Amenity, AmenityCategory } from '@/types/address';

let counter = 0;
const makeAmenity = (category: AmenityCategory, distance: number): Amenity => {
  counter += 1;
  return {
    osmId: `node/${counter}`,
    category,
    kind: category,
    name: undefined,
    lat: 0,
    lon: 0,
    distance,
  };
};

describe('buildBreakdown', () => {
  it('counts amenities within the radius per category and computes nearest/fulfillment', () => {
    const amenities: Amenity[] = [
      makeAmenity('grocery', 0),
      makeAmenity('grocery', 200),
      makeAmenity('grocery', WALK_OPTIONS.radius + 1), // outside the radius
    ];

    const breakdown = buildBreakdown(amenities, WALK_OPTIONS);
    const grocery = breakdown.find((b) => b.category === 'grocery')!;

    expect(grocery.count).toBe(2);
    expect(grocery.nearest).toBe(0);
    expect(grocery.fulfillment).toBeGreaterThan(0);
    expect(grocery.fulfillment).toBeLessThanOrEqual(1);
  });

  it('returns every displayed category, even with zero amenities', () => {
    const breakdown = buildBreakdown([], WALK_OPTIONS);
    expect(breakdown.map((b) => b.category).sort()).toEqual(
      [...CATEGORY_ORDER].sort(),
    );
    for (const contribution of breakdown) {
      expect(contribution.count).toBe(0);
      expect(contribution.nearest).toBeNull();
      expect(contribution.fulfillment).toBe(0);
    }
  });

  it('caps fulfillment at 1 no matter how saturated a category is', () => {
    const amenities = Array.from({ length: 20 }, () =>
      makeAmenity('dining', 0),
    );
    const breakdown = buildBreakdown(amenities, WALK_OPTIONS);
    const dining = breakdown.find((b) => b.category === 'dining')!;
    expect(dining.fulfillment).toBe(1);
  });
});

describe('walkScore / driveScore', () => {
  it('scores 0 with no amenities nearby', () => {
    expect(walkScore([]).value).toBe(0);
    expect(driveScore([]).value).toBe(0);
  });

  it('scores 100 when every scored category is fully saturated', () => {
    const saturated = CATEGORY_ORDER.flatMap((category) =>
      Array.from({ length: 10 }, () => makeAmenity(category, 0)),
    );
    expect(walkScore(saturated).value).toBe(100);
    expect(driveScore(saturated).value).toBe(100);
  });

  it('excludes transit from the drive score but not the walk score', () => {
    const transitOnly = Array.from({ length: 10 }, () =>
      makeAmenity('transit', 0),
    );
    expect(walkScore(transitOnly).value).toBeGreaterThan(0);
    expect(driveScore(transitOnly).value).toBe(0);
  });

  it('labels a 0 score "Isolated" and a fully saturated score a "Paradise"', () => {
    expect(walkScore([]).band.label).toBe('Isolated');

    const saturated = CATEGORY_ORDER.flatMap((category) =>
      Array.from({ length: 10 }, () => makeAmenity(category, 0)),
    );
    expect(walkScore(saturated).band.label).toBe("Walker's Paradise");
    expect(driveScore(saturated).band.label).toBe("Driver's Paradise");
  });
});

describe('urbanIndex', () => {
  it('reports zero density with no amenities', () => {
    const index = urbanIndex([]);
    expect(index.density).toBe(0);
    expect(index.label).toBe('Rural');
    expect(index.value).toBe(0);
  });

  it('only counts amenities within the walk radius', () => {
    const amenities = [
      makeAmenity('grocery', 0),
      makeAmenity('grocery', WALK_OPTIONS.radius + 100),
    ];
    expect(urbanIndex(amenities).density).toBeGreaterThan(0);
  });

  it('classifies a very dense walk radius as Urban Core', () => {
    const dense = Array.from({ length: 2000 }, () =>
      makeAmenity('shopping', 0),
    );
    const index = urbanIndex(dense);
    expect(index.label).toBe('Urban Core');
    expect(index.value).toBe(100);
  });
});
