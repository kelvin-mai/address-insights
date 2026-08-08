import type { LucideIcon } from 'lucide-react';

export type Address = {
  label: string;
  primary: string;
  secondary: string;
  lat: number;
  lon: number;
  osmId: string;
};

export type AmenityCategory =
  | 'grocery'
  | 'dining'
  | 'shopping'
  | 'transit'
  | 'parks'
  | 'health'
  | 'education'
  | 'services'
  | 'entertainment'
  | 'other';

export type CategoryMeta = {
  label: string;
  color: string;
  Icon: LucideIcon;
};

export type Amenity = {
  osmId: string;
  category: AmenityCategory;
  kind: string;
  name?: string;
  lat: number;
  lon: number;
  distance: number;
};

export type RecentSearchInput = Pick<Address, 'label' | 'lat' | 'lon'> &
  Partial<Pick<Address, 'primary' | 'secondary' | 'osmId'>>;

export type RecentSearch = RecentSearchInput & {
  ts: number;
};
