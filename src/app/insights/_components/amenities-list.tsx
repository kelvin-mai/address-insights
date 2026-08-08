import { CATEGORY_META, formatAmenityLabel } from '@/lib/amenity';
import { formatDistance, walkMinutes } from '@/lib/utils';
import type { Amenity } from '@/types/address';

type AmenitiesListProps = {
  amenities: Amenity[];
  emptyMessage?: string;
};

export const AmenitiesList: React.FC<AmenitiesListProps> = ({
  amenities,
  emptyMessage = 'No amenities found nearby.',
}) => {
  if (amenities.length === 0) {
    return (
      <p className='text-muted-foreground px-4 py-8 text-center text-sm'>
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul className='divide-border divide-y'>
      {amenities.map((amenity, i) => {
        const { label, color, Icon } = CATEGORY_META[amenity.category];
        return (
          <li
            key={`${i}_${amenity.osmId}`}
            className='flex items-center gap-3 px-4 py-2.5'
          >
            <span
              className='flex size-7 shrink-0 items-center justify-center rounded-md'
              style={{ backgroundColor: `${color}1f`, color }}
            >
              <Icon className='size-3.5' aria-hidden='true' />
            </span>
            <div className='min-w-0 flex-1'>
              <p className='text-foreground truncate text-sm font-medium'>
                {amenity.name ?? formatAmenityLabel(amenity.kind)}
              </p>
              <p className='text-muted-foreground text-xs'>{label}</p>
            </div>
            <div className='shrink-0 text-right'>
              <p className='text-foreground font-mono text-xs'>
                {formatDistance(amenity.distance)}
              </p>
              <p className='text-muted-foreground text-[10px]'>
                {walkMinutes(amenity.distance)} min walk
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
};
