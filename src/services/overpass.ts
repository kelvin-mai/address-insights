import { AMENITY_TAG_VALUES, classifyTags, OSM_TAG_KEYS } from '@/lib/amenity';
import {
  DRIVE_RADIUS_METERS,
  DRIVE_RESULT_CAP,
  USER_AGENT,
  WALK_RADIUS_METERS,
  WALK_RESULT_CAP,
} from '@/lib/constants';
import { haversineDistance, sleep } from '@/lib/utils';
import type { Amenity } from '@/types/address';
import { OverpassElement, OverpassResponse } from '@/types/openstreetmap';

const OVERPASS_MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

const RETRYABLE_STATUSES = new Set([429, 504]);

const buildQuery = (radius: number, lat: number, lon: number): string => {
  const around = `(around:${radius},${lat},${lon})`;
  const amenityClauses = AMENITY_TAG_VALUES.flatMap((value) => [
    `node[amenity=${value}]${around};`,
    `way[amenity=${value}]${around};`,
  ]);
  const keyClauses = OSM_TAG_KEYS.flatMap((key) => [
    `node[${key}]${around};`,
    `way[${key}]${around};`,
  ]);
  const clauses = [...amenityClauses, ...keyClauses].join('\n  ');

  return `[out:json][timeout:25];\n(\n  ${clauses}\n);\nout center;`;
};

const fetchAmenityElements = async (
  radius: number,
  lat: number,
  lon: number,
): Promise<OverpassElement[]> => {
  const body = `data=${encodeURIComponent(buildQuery(radius, lat, lon))}`;

  let lastError: unknown;
  for (const mirror of OVERPASS_MIRRORS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(mirror, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': USER_AGENT,
          },
          body,
          next: { revalidate: 86_400 },
        });

        if (res.ok) {
          const data: OverpassResponse = await res.json();
          if (!data.remark) return data.elements;
          lastError = new Error(
            `Overpass returned a partial result: ${data.remark}`,
          );
          if (attempt === 0) {
            await sleep(600);
            continue;
          }
          break;
        }

        lastError = new Error(`Amenity lookup failed (${res.status})`);
        if (RETRYABLE_STATUSES.has(res.status) && attempt === 0) {
          await sleep(600);
          continue;
        }
        break;
      } catch (err) {
        lastError = err;
        break;
      }
    }
  }
  throw lastError ?? new Error('Amenity lookup failed');
};

const toAmenity = (
  el: OverpassElement,
  center: { lat: number; lon: number },
): Amenity | null => {
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (lat == null || lon == null) return null;

  const { category, kind } = classifyTags(el.tags);
  if (category === 'other') return null;

  return {
    osmId: `${el.type}/${el.id}`,
    category,
    kind,
    name: el.tags?.name,
    lat,
    lon,
    distance: haversineDistance(center.lat, center.lon, lat, lon),
  };
};

export const searchAmenities = async (
  lat: number,
  lon: number,
  radius = DRIVE_RADIUS_METERS,
): Promise<Amenity[]> => {
  const clampedRadius = Math.min(Math.max(radius, 100), DRIVE_RADIUS_METERS);

  const elements = await fetchAmenityElements(clampedRadius, lat, lon);

  const byOsmId = new Map<string, OverpassElement>();
  for (const el of elements) {
    byOsmId.set(`${el.type}/${el.id}`, el);
  }

  const results = Array.from(byOsmId.values())
    .map((el) => toAmenity(el, { lat, lon }))
    .filter((amenity): amenity is Amenity => amenity !== null)
    .sort((a, b) => a.distance - b.distance);

  const withinWalk = results
    .filter((amenity) => amenity.distance <= WALK_RADIUS_METERS)
    .slice(0, WALK_RESULT_CAP);
  const beyondWalk = results
    .filter((amenity) => amenity.distance > WALK_RADIUS_METERS)
    .slice(0, DRIVE_RESULT_CAP);

  return [...withinWalk, ...beyondWalk];
};
