'use client';

import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRecordRecentSearch } from '@/hooks/use-record-recent-search';
import {
  DRIVE_RADIUS_MILES,
  METERS_PER_MILE,
  WALK_RADIUS_MILES,
} from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { Amenity, AmenityCategory } from '@/types/address';

import { CATEGORY_META, CATEGORY_ORDER } from '@/lib/amenity';

import { AmenitiesList } from './amenities-list';
import { MapView } from './map-view';

type RadiusMode = 'walk' | 'drive';

const RADIUS_MILES: Record<RadiusMode, number> = {
  walk: WALK_RADIUS_MILES,
  drive: DRIVE_RADIUS_MILES,
};

const MAP_MARKER_CAP = 250;
const LIST_CAP = 80;

type InsightsExplorerProps = {
  center: {
    lat: number;
    lon: number;
    label: string;
    primary?: string;
    secondary?: string;
  };
  amenities: Amenity[];
};

export const InsightsExplorer: React.FC<InsightsExplorerProps> = ({
  center,
  amenities,
}) => {
  useRecordRecentSearch(center);

  const [mode, setMode] = useState<RadiusMode>('walk');
  const [activeCategory, setActiveCategory] = useState<AmenityCategory | null>(
    null,
  );

  const radiusMiles = RADIUS_MILES[mode];
  const radiusMeters = radiusMiles * METERS_PER_MILE;

  const withinRadius = useMemo(
    () => amenities.filter((amenity) => amenity.distance <= radiusMeters),
    [amenities, radiusMeters],
  );

  const counts = useMemo(() => {
    const map = new Map<AmenityCategory, number>();
    for (const amenity of withinRadius) {
      map.set(amenity.category, (map.get(amenity.category) ?? 0) + 1);
    }
    return map;
  }, [withinRadius]);

  const filtered = useMemo(
    () =>
      activeCategory
        ? withinRadius.filter((amenity) => amenity.category === activeCategory)
        : withinRadius,
    [withinRadius, activeCategory],
  );

  const mapAmenities = useMemo(
    () => filtered.slice(0, MAP_MARKER_CAP),
    [filtered],
  );
  const listAmenities = useMemo(() => filtered.slice(0, LIST_CAP), [filtered]);

  const toggleCategory = (category: AmenityCategory) => {
    setActiveCategory((current) => (current === category ? null : category));
  };

  return (
    <section aria-labelledby='map-heading' className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h2
            id='map-heading'
            className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'
          >
            Explore the map
          </h2>
          <p className='text-muted-foreground font-mono text-xs tracking-tight'>
            {amenities.length} amenities analyzed
          </p>
        </div>

        <Tabs
          value={mode}
          onValueChange={(value) => setMode(value as RadiusMode)}
        >
          <TabsList>
            <TabsTrigger value='walk'>
              Walk · {WALK_RADIUS_MILES} mi
            </TabsTrigger>
            <TabsTrigger value='drive'>
              Drive · {DRIVE_RADIUS_MILES} mi
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className='flex flex-wrap gap-2'>
        {CATEGORY_ORDER.map((category) => {
          const meta = CATEGORY_META[category];
          const count = counts.get(category) ?? 0;
          const isEmpty = count === 0;
          const isActive = activeCategory === category;
          return (
            <Badge
              key={category}
              variant='secondary'
              onClick={() => !isEmpty && toggleCategory(category)}
              aria-disabled={isEmpty}
              className={cn(
                'transition-all',
                isEmpty ? 'cursor-not-allowed opacity-40' : 'cursor-pointer',
                isActive && 'border-transparent text-white',
              )}
              style={isActive ? { backgroundColor: meta.color } : undefined}
            >
              <meta.Icon className='size-3.5' aria-hidden='true' />
              {meta.label}
              <span
                className={cn(
                  'font-mono',
                  isActive ? 'opacity-90' : 'text-muted-foreground',
                )}
              >
                {count}
              </span>
            </Badge>
          );
        })}
      </div>

      <div className='grid gap-4 lg:grid-cols-5'>
        <div className='border-border overflow-hidden rounded-2xl border lg:col-span-3'>
          <div className='h-105 w-full lg:h-140'>
            <MapView
              center={center}
              amenities={mapAmenities}
              radius={radiusMeters}
            />
          </div>
        </div>

        <div className='border-border bg-card flex flex-col rounded-2xl border lg:col-span-2 lg:h-140'>
          <div className='border-border border-b px-4 py-3'>
            <p className='text-foreground text-sm font-medium'>
              {filtered.length} amenit{filtered.length === 1 ? 'y' : 'ies'}{' '}
              within {radiusMiles} mi
            </p>
            {activeCategory && (
              <button
                type='button'
                onClick={() => setActiveCategory(null)}
                className='text-primary mt-0.5 cursor-pointer text-xs hover:underline'
              >
                Clear filters
              </button>
            )}
          </div>
          <div className='flex-1 scrollbar-gutter-stable overflow-y-auto'>
            <AmenitiesList
              amenities={listAmenities}
              emptyMessage={
                activeCategory
                  ? 'No amenities match this filter.'
                  : 'No amenities found nearby.'
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
};
