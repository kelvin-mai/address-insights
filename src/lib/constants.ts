export const EXAMPLES = [
  {
    primary: '350 5th Ave',
    secondary: 'New York, NY',
    lat: 40.7484,
    lon: -73.9857,
  },
  {
    primary: '1 Ferry Building',
    secondary: 'San Francisco, CA',
    lat: 37.7955,
    lon: -122.3937,
  },
  {
    primary: '233 S Wacker Dr',
    secondary: 'Chicago, IL',
    lat: 41.8789,
    lon: -87.6359,
  },
];

export const DEBOUNCE_MS = 350;
export const MIN_QUERY_LENGTH = 3;

export const USER_AGENT =
  'AddressInsights/1.0 (https://vercel.com; address-insights demo app)';

export const METERS_PER_MILE = 1609.34;

export const WALK_RADIUS_MILES = 0.5;
export const DRIVE_RADIUS_MILES = 3;
export const WALK_RADIUS_METERS = Math.round(
  WALK_RADIUS_MILES * METERS_PER_MILE,
);
export const DRIVE_RADIUS_METERS = Math.round(
  DRIVE_RADIUS_MILES * METERS_PER_MILE,
);

export const WALK_RESULT_CAP = 400;
export const DRIVE_RESULT_CAP = 600;

export const RECENT_SEARCHES_KEY = 'address-insights:recent-searches';
export const RECENT_SEARCHES_MAX = 12;

export const RETRYABLE_STATUSES = new Set([429, 504]);
export const CACHE_REVALIDATE_SECONDS = 86_400;
export const COORD_PRECISION = 1e5;
