const EARTH_RADIUS_METERS = 6_371_000;
const FEET_PER_METER = 3.28084;
const METERS_PER_MILE = 1609.34;

export function hasValidCoordinates({
  lat,
  lon,
}: {
  lat: number;
  lon: number;
}) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
}

/** Great-circle distance between two coordinates in meters (Haversine). */
export const haversineDistance = (
  aLat: number,
  aLon: number,
  bLat: number,
  bLon: number,
) => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const lat1 = toRad(aLat);
  const lat2 = toRad(bLat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(h)));
};

/** Formats a distance in meters as a compact imperial string (ft / mi). */
export const formatDistance = (meters: number) => {
  const feet = meters * FEET_PER_METER;
  if (feet < 1000) {
    return `${Math.round(feet / 10) * 10} ft`;
  }
  const miles = meters / METERS_PER_MILE;
  return `${miles.toFixed(miles < 10 ? 1 : 0)} mi`;
};

/** Rough walking time in minutes at ~1.35 m/s (≈80 m/min). */
export const walkMinutes = (meters: number) =>
  Math.max(1, Math.round(meters / 80));

/**
 * Distance decay: an amenity at the door counts fully, one at the edge of
 * the radius counts for nothing, with a smooth quadratic falloff in between.
 */
export const decay = (distance: number, maxDistance: number) => {
  if (distance <= 0) return 1;
  if (distance >= maxDistance) return 0;
  const x = distance / maxDistance;
  return (1 - x) ** 2;
};
