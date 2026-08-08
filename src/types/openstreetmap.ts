export type OSMAddress = {
  house_number?: string;
  road?: string;
  neighborhood?: string;
  suburb?: string;
  city?: string;
  town?: string;
  village?: string;
  state?: string;
  postcode?: string;
  country?: string;
};

export type OSMPlace = {
  osm_type: string;
  osm_id: number;
  lat: string;
  lon: string;
  display_name: string;
  name?: string;
  address?: OSMAddress;
};

export type OverpassElement = {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

export type OverpassResponse = {
  elements: OverpassElement[];
  /**
   * Present on partial/failed runs (e.g. a server-side timeout). Overpass
   * still returns HTTP 200 in that case, so this must be checked explicitly
   * — otherwise a timeout silently looks like "zero amenities found".
   */
  remark?: string;
};
