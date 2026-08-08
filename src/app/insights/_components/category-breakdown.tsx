import {
  Progress,
  ProgressIndicator,
  ProgressTrack,
} from '@/components/ui/progress';
import {
  buildBreakdown,
  CATEGORY_META,
  CATEGORY_ORDER,
  DRIVE_OPTIONS,
  WALK_OPTIONS,
  type CategoryContribution,
} from '@/lib/amenity';
import { formatDistance, walkMinutes } from '@/lib/utils';
import type { Amenity } from '@/types/address';

type CategoryBreakdownProps = {
  amenities: Amenity[];
};

export const CategoryBreakdown: React.FC<CategoryBreakdownProps> = ({
  amenities,
}) => {
  const walkBreakdown = buildBreakdown(amenities, WALK_OPTIONS);
  const driveBreakdown = buildBreakdown(amenities, DRIVE_OPTIONS);
  const walkMap = new Map(
    walkBreakdown.map((b: CategoryContribution) => [b.category, b]),
  );
  const driveMap = new Map(
    driveBreakdown.map((b: CategoryContribution) => [b.category, b]),
  );

  return (
    <section aria-labelledby='breakdown-heading'>
      <h2
        id='breakdown-heading'
        className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'
      >
        What&apos;s nearby
      </h2>
      <div className='mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
        {CATEGORY_ORDER.map((category) => {
          const { label, color, Icon } = CATEGORY_META[category];
          const w = walkMap.get(category);
          const d = driveMap.get(category);
          const nearest = w?.nearest ?? d?.nearest ?? null;
          const fulfillment = w?.fulfillment ?? 0;

          return (
            <div
              key={category}
              className='border-border bg-card rounded-xl border p-4'
            >
              <div className='flex items-center gap-2.5'>
                <span
                  className='inline-flex size-8 items-center justify-center rounded-lg'
                  style={{ backgroundColor: `${color}1f`, color }}
                >
                  <Icon className='size-4' aria-hidden='true' />
                </span>
                <div className='min-w-0'>
                  <p className='text-foreground text-sm font-medium'>{label}</p>
                  <p className='text-muted-foreground text-xs'>
                    {nearest != null
                      ? `Nearest ${formatDistance(nearest)} · ${walkMinutes(nearest)} min walk`
                      : 'None within reach'}
                  </p>
                </div>
              </div>

              <Progress value={Math.ceil(fulfillment * 100)} className='mt-3'>
                <ProgressTrack className='bg-secondary h-1.5'>
                  <ProgressIndicator style={{ backgroundColor: color }} />
                </ProgressTrack>
              </Progress>

              <div className='text-muted-foreground mt-2 flex justify-between font-mono text-[11px]'>
                <span>{w?.count ?? 0} within walk</span>
                <span>{d?.count ?? 0} within drive</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
