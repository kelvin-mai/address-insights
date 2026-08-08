import { CATEGORY_ORDER } from './taxonomy';
import {
  DRIVE_RADIUS_METERS,
  METERS_PER_MILE,
  WALK_RADIUS_METERS,
} from '@/lib/constants';
import { decay } from '@/lib/utils';
import type { Amenity, AmenityCategory } from '@/types/address';

/**
 * Category weights express how much each amenity type matters to everyday
 * livability. They are relative — the engine normalizes against their sum.
 * Ported as-is from the reference app. "shopping" is always empty here — our
 * Overpass query intentionally skips the generic `shop=*` catch-all (see
 * amenity-taxonomy.ts) — so it permanently costs 2 of the ~19.25 total
 * weight. Every other category is fetched and scored for real.
 */
const CATEGORY_WEIGHTS: Record<Exclude<AmenityCategory, 'other'>, number> = {
  grocery: 3,
  dining: 3,
  transit: 2.5,
  parks: 2,
  shopping: 2,
  health: 1.5,
  education: 1.25,
  services: 1.25,
  entertainment: 1,
};

export type CategoryContribution = {
  category: AmenityCategory;
  count: number;
  nearest: number | null;
  fulfillment: number;
};

export type ScoreOptions = {
  /** Radius (meters) that counts toward the score. */
  radius: number;
  /**
   * How many "fully close" amenities are needed to max out a single
   * category. Walking rewards immediate variety (low value); driving
   * assumes you can reach more, so it takes more to saturate.
   */
  saturationCount: number;
};

export const WALK_OPTIONS: ScoreOptions = {
  radius: WALK_RADIUS_METERS,
  saturationCount: 2,
};
export const DRIVE_OPTIONS: ScoreOptions = {
  radius: DRIVE_RADIUS_METERS,
  saturationCount: 4,
};

export const buildBreakdown = (
  amenities: Amenity[],
  opts: ScoreOptions,
): CategoryContribution[] =>
  CATEGORY_ORDER.map((category) => {
    const inCategory = amenities.filter(
      (amenity) =>
        amenity.category === category && amenity.distance <= opts.radius,
    );
    const decaySum = inCategory.reduce(
      (sum, amenity) => sum + decay(amenity.distance, opts.radius),
      0,
    );
    const nearest = inCategory.length
      ? Math.min(...inCategory.map((amenity) => amenity.distance))
      : null;
    return {
      category,
      count: inCategory.length,
      nearest,
      fulfillment: Math.min(1, decaySum / opts.saturationCount),
    };
  });

export type ScoreBand = {
  label: string;
  description: string;
};

export type Score = {
  /** 0-100 */
  value: number;
  band: ScoreBand;
  breakdown: CategoryContribution[];
};

const bandForScore = (value: number, mode: 'walk' | 'drive'): ScoreBand => {
  const noun = mode === 'walk' ? 'errands' : 'destinations';
  if (value >= 90) {
    return {
      label: mode === 'walk' ? "Walker's Paradise" : "Driver's Paradise",
      description: `Daily ${noun} require no compromise — almost everything is close.`,
    };
  }
  if (value >= 70) {
    return {
      label: 'Very Convenient',
      description: `Most ${noun} can be accomplished quickly and easily.`,
    };
  }
  if (value >= 50) {
    return {
      label: 'Somewhat Convenient',
      description: `Some ${noun} are nearby; others take more effort.`,
    };
  }
  if (value >= 25) {
    return {
      label: 'Car-Dependent',
      description: `Most ${noun} require a vehicle.`,
    };
  }
  return {
    label: 'Isolated',
    description: `Very few ${noun} are reachable from here.`,
  };
};

/**
 * Transit doesn't factor into the drive score — someone driving already has
 * a car, so nearby transit isn't part of what makes the area convenient for
 * them the way it is for a walker.
 */
const isScoredCategory = (
  category: Exclude<AmenityCategory, 'other'>,
  mode: 'walk' | 'drive',
) => mode === 'walk' || category !== 'transit';

const scoreFromBreakdown = (
  breakdown: CategoryContribution[],
  mode: 'walk' | 'drive',
): number => {
  const totalWeight = (
    Object.entries(CATEGORY_WEIGHTS) as [
      Exclude<AmenityCategory, 'other'>,
      number,
    ][]
  ).reduce(
    (sum, [category, weight]) =>
      isScoredCategory(category, mode) ? sum + weight : sum,
    0,
  );
  const achieved = breakdown.reduce((sum, contribution) => {
    if (contribution.category === 'other') return sum;
    if (!isScoredCategory(contribution.category, mode)) return sum;
    return (
      sum + CATEGORY_WEIGHTS[contribution.category] * contribution.fulfillment
    );
  }, 0);
  return Math.round((achieved / totalWeight) * 100);
};

const computeScore = (
  amenities: Amenity[],
  opts: ScoreOptions,
  mode: 'walk' | 'drive',
): Score => {
  const breakdown = buildBreakdown(amenities, opts);
  const value = scoreFromBreakdown(breakdown, mode);
  return { value, band: bandForScore(value, mode), breakdown };
};

export const walkScore = (amenities: Amenity[]): Score =>
  computeScore(amenities, WALK_OPTIONS, 'walk');

export const driveScore = (amenities: Amenity[]): Score =>
  computeScore(amenities, DRIVE_OPTIONS, 'drive');

export type UrbanClass =
  'Rural' | 'Light Suburban' | 'Suburban' | 'Urban' | 'Urban Core';

export type UrbanIndex = {
  /** 0-100 */
  value: number;
  label: UrbanClass;
  /** Amenities per square mile within the walking radius. */
  density: number;
  description: string;
};

/**
 * 1 square mile in square kilometers. The density thresholds and log-scale
 * saturation point below were originally calibrated in amenities/km² — this
 * converts them so the same real-world density still classifies the same
 * way now that the metric (and the UI) is expressed in amenities/mi².
 */
const SQ_MI_IN_SQ_KM = (METERS_PER_MILE / 1000) ** 2;

/**
 * Urban / Suburban index derived from amenity density within the walking
 * radius. Density is amenities per square mile.
 */
export const urbanIndex = (amenities: Amenity[]): UrbanIndex => {
  const radiusMiles = WALK_OPTIONS.radius / METERS_PER_MILE;
  const areaMi2 = Math.PI * radiusMiles * radiusMiles;
  const within = amenities.filter(
    (amenity) => amenity.distance <= WALK_OPTIONS.radius,
  );
  const density = within.length / areaMi2;

  // Log scaling: a density of ~200/km² (≈518/mi²) maps to ~100.
  const saturationDensity = 200 * SQ_MI_IN_SQ_KM;
  const value = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        (Math.log10(density + 1) / Math.log10(saturationDensity + 1)) * 100,
      ),
    ),
  );

  let label: UrbanClass;
  let description: string;
  if (density >= 120 * SQ_MI_IN_SQ_KM) {
    label = 'Urban Core';
    description = 'Dense, mixed-use surroundings typical of a city center.';
  } else if (density >= 60 * SQ_MI_IN_SQ_KM) {
    label = 'Urban';
    description = 'A busy, walkable neighborhood with plenty of activity.';
  } else if (density >= 25 * SQ_MI_IN_SQ_KM) {
    label = 'Suburban';
    description = 'A residential feel with a moderate cluster of amenities.';
  } else if (density >= 5 * SQ_MI_IN_SQ_KM) {
    label = 'Light Suburban';
    description = 'Mostly residential with a few scattered destinations.';
  } else {
    label = 'Rural';
    description = 'Sparse surroundings with little nearby development.';
  }

  return { value, label, density: Math.round(density * 10) / 10, description };
};
