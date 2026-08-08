'use client';

import { useMemo } from 'react';

import {
  Map,
  MapCircle,
  MapMarker,
  MapPopup,
  MapTileLayer,
  MapZoomControl,
} from '@/components/ui/map';
import type { Amenity, AmenityCategory } from '@/types/address';

import { CATEGORY_META, formatAmenityLabel } from '@/lib/amenity';

type MapViewProps = {
  center: { lat: number; lon: number; label: string };
  amenities: Amenity[];
  radius?: number;
};

const HomeMarkerIcon = () => (
  <span className='border-background bg-primary block size-5 rounded-full border-[3px] shadow-md' />
);

const AmenityMarkerIcon: React.FC<{ category: AmenityCategory }> = ({
  category,
}) => {
  const { Icon, color } = CATEGORY_META[category];
  return (
    <span
      className='border-background flex size-6 items-center justify-center rounded-full border-2 text-white shadow-sm'
      style={{ backgroundColor: color }}
    >
      <Icon className='size-3.5' />
    </span>
  );
};

export const MapView: React.FC<MapViewProps> = ({
  center,
  amenities,
  radius = 500,
}) => {
  const position = useMemo<[number, number]>(
    () => [center.lat, center.lon],
    [center.lat, center.lon],
  );

  return (
    <Map center={position} attributionControl>
      <MapTileLayer />
      <MapZoomControl />

      <MapCircle
        center={position}
        radius={radius}
        pathOptions={{ weight: 1, fillOpacity: 0.05 }}
      />

      <MapMarker position={position} icon={<HomeMarkerIcon />}>
        <MapPopup>
          <p className='text-sm font-medium'>{center.label}</p>
        </MapPopup>
      </MapMarker>

      {amenities.map((amenity) => (
        <MapMarker
          key={amenity.osmId}
          position={[amenity.lat, amenity.lon]}
          icon={<AmenityMarkerIcon category={amenity.category} />}
        >
          <MapPopup>
            <p className='text-sm font-medium'>
              {amenity.name ?? formatAmenityLabel(amenity.kind)}
            </p>
            <p className='text-muted-foreground text-xs'>
              {formatAmenityLabel(amenity.kind)}
            </p>
          </MapPopup>
        </MapMarker>
      ))}
    </Map>
  );
};
