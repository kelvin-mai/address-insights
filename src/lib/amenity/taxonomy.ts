import {
  Bus,
  Clapperboard,
  GraduationCap,
  HeartPulse,
  Landmark,
  MapPin,
  ShoppingBag,
  ShoppingCart,
  TreePine,
  Utensils,
} from 'lucide-react';

import type { AmenityCategory, CategoryMeta } from '@/types/address';

export const formatAmenityLabel = (value: string) =>
  value
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export const CATEGORY_META: Record<AmenityCategory, CategoryMeta> = {
  grocery: { label: 'Groceries', color: '#2f9e6f', Icon: ShoppingCart },
  dining: { label: 'Dining', color: '#e0912f', Icon: Utensils },
  shopping: { label: 'Shopping', color: '#b5642f', Icon: ShoppingBag },
  transit: { label: 'Transit', color: '#3f7fd6', Icon: Bus },
  parks: { label: 'Parks & Rec', color: '#4faa4a', Icon: TreePine },
  health: { label: 'Health', color: '#d6564f', Icon: HeartPulse },
  education: { label: 'Schools', color: '#7b5fd0', Icon: GraduationCap },
  services: { label: 'Services', color: '#5a8aa0', Icon: Landmark },
  entertainment: { label: 'Culture', color: '#c94f9c', Icon: Clapperboard },
  other: { label: 'Other', color: '#71717a', Icon: MapPin },
};

export const CATEGORY_ORDER: AmenityCategory[] = [
  'grocery',
  'dining',
  'transit',
  'parks',
  'shopping',
  'health',
  'education',
  'services',
  'entertainment',
];

export const OSM_TAG_KEYS = [
  'shop',
  'leisure',
  'public_transport',
  'railway',
] as const;

/**
 * Specific `amenity` values fetched by services/overpass.ts as equality
 * clauses, not a bare `[amenity]` existence filter — `amenity` also covers
 * street furniture (benches, waste baskets, vending machines, ...) that
 * would otherwise bloat the response for no classification benefit. Keep in
 * sync with the `amenity` checks in classifyTags below.
 */
export const AMENITY_TAG_VALUES = [
  // dining
  'restaurant',
  'cafe',
  'fast_food',
  'bar',
  'pub',
  'food_court',
  'ice_cream',
  // parks
  'gym',
  // health
  'pharmacy',
  'hospital',
  'clinic',
  'doctors',
  'dentist',
  // education
  'school',
  'university',
  'college',
  'kindergarten',
  // services
  'bank',
  'atm',
  'post_office',
  'post_box',
  'fuel',
  'car_sharing',
  // entertainment
  'library',
  'cinema',
  'theatre',
  'arts_centre',
  'nightclub',
] as const;

export const classifyTags = (
  tags: Record<string, string> | undefined,
): { category: AmenityCategory; kind: string } => {
  if (!tags) return { category: 'other', kind: 'other' };

  const { amenity, shop, leisure, public_transport, railway, highway } = tags;

  if (
    public_transport === 'station' ||
    public_transport === 'stop_position' ||
    public_transport === 'platform' ||
    railway === 'station' ||
    railway === 'subway_entrance' ||
    railway === 'tram_stop' ||
    highway === 'bus_stop'
  ) {
    return {
      category: 'transit',
      kind: public_transport ?? railway ?? highway!,
    };
  }

  if (
    shop === 'supermarket' ||
    shop === 'grocery' ||
    shop === 'convenience' ||
    shop === 'greengrocer' ||
    shop === 'bakery' ||
    shop === 'butcher' ||
    shop === 'deli'
  ) {
    return { category: 'grocery', kind: shop };
  }

  if (
    amenity === 'restaurant' ||
    amenity === 'cafe' ||
    amenity === 'fast_food' ||
    amenity === 'bar' ||
    amenity === 'pub' ||
    amenity === 'food_court' ||
    amenity === 'ice_cream'
  ) {
    return { category: 'dining', kind: amenity };
  }

  if (
    amenity === 'gym' ||
    leisure === 'park' ||
    leisure === 'playground' ||
    leisure === 'fitness_centre' ||
    leisure === 'sports_centre' ||
    leisure === 'pitch' ||
    leisure === 'nature_reserve'
  ) {
    return { category: 'parks', kind: amenity ?? leisure! };
  }

  if (
    amenity === 'pharmacy' ||
    amenity === 'hospital' ||
    amenity === 'clinic' ||
    amenity === 'doctors' ||
    amenity === 'dentist' ||
    shop === 'chemist'
  ) {
    return { category: 'health', kind: amenity ?? shop! };
  }

  if (
    amenity === 'school' ||
    amenity === 'university' ||
    amenity === 'college' ||
    amenity === 'kindergarten'
  ) {
    return { category: 'education', kind: amenity };
  }

  if (
    amenity === 'bank' ||
    amenity === 'atm' ||
    amenity === 'post_office' ||
    amenity === 'post_box' ||
    amenity === 'fuel' ||
    amenity === 'car_sharing'
  ) {
    return { category: 'services', kind: amenity };
  }

  if (
    amenity === 'library' ||
    amenity === 'cinema' ||
    amenity === 'theatre' ||
    amenity === 'arts_centre' ||
    amenity === 'nightclub'
  ) {
    return { category: 'entertainment', kind: amenity };
  }

  if (shop) {
    return { category: 'shopping', kind: shop };
  }

  return { category: 'other', kind: 'other' };
};
