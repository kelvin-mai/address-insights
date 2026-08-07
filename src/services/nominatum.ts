import { USER_AGENT } from '@/lib/constants';
import type { OSMPlace } from '@/types/openstreetmap';
import type { Address } from '@/types/address';

const NOMINATIM = 'https://nominatim.openstreetmap.org';

const toResult = (place: OSMPlace): Address => {
  const { address } = place;
  const street = [address?.house_number, address?.road]
    .filter(Boolean)
    .join(' ');
  const primary =
    street ||
    place.name ||
    address?.neighborhood ||
    place.display_name.split(',')[0];

  const city =
    address?.city || address?.town || address?.village || address?.suburb;
  const secondary =
    [city, address?.state, address?.country].filter(Boolean).join(', ') ||
    place.display_name.split(',').slice(1).join(',').trim();

  return {
    label: place.display_name,
    primary,
    secondary,
    lat: Number.parseFloat(place.lat),
    lon: Number.parseFloat(place.lon),
    osmId: `${place.osm_type}/${place.osm_id}`,
  };
};

export const searchAddress = async (
  query: string,
  limit = 5,
  signal?: AbortSignal,
) => {
  const q = query.trim();

  const url = new URL(`${NOMINATIM}/search`);
  url.searchParams.set('q', q);
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('limit', String(Math.min(Math.max(limit, 1), 10)));

  const res = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
      'Accept-Language': 'en',
    },
    next: { revalidate: 86_400 },
    signal,
  });

  if (!res.ok) {
    throw new Error(`Geocoding failed (${res.status})`);
  }

  const data: OSMPlace[] = await res.json();
  return data.map(toResult);
};
