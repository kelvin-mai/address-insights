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
