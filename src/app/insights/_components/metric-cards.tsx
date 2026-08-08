import { Car, Compass, Footprints, type LucideIcon } from 'lucide-react';

import { CircularProgress } from '@/components/common/circular-progress';
import type { Score, UrbanIndex } from '@/lib/amenity';

type MetricShellProps = {
  Icon: LucideIcon;
  eyebrow: string;
  children: React.ReactNode;
};

const MetricShell: React.FC<MetricShellProps> = ({
  Icon,
  eyebrow,
  children,
}) => (
  <div className='border-border bg-card flex flex-col items-center rounded-2xl border p-6 text-center'>
    <div className='text-muted-foreground flex items-center gap-2 text-xs font-medium tracking-wide uppercase'>
      <Icon className='size-4' aria-hidden='true' />
      {eyebrow}
    </div>
    <div className='mt-4'>{children}</div>
  </div>
);

type ScoreMetricCardProps = {
  score: Score;
  kind: 'walk' | 'drive';
};

export const ScoreMetricCard: React.FC<ScoreMetricCardProps> = ({
  score,
  kind,
}) => {
  const isWalk = kind === 'walk';
  const label = isWalk ? 'Walk Score' : 'Drive Score';
  return (
    <MetricShell Icon={isWalk ? Footprints : Car} eyebrow={label}>
      <CircularProgress
        value={score.value}
        colorClassName={isWalk ? 'stroke-chart-1' : 'stroke-chart-2'}
        label={label}
      />
      <p className='text-foreground mt-4 text-sm font-semibold'>
        {score.band.label}
      </p>
      <p className='text-muted-foreground mt-1 text-xs leading-relaxed'>
        {score.band.description}
      </p>
    </MetricShell>
  );
};

type UrbanIndexCardProps = {
  index: UrbanIndex;
};

export const UrbanIndexCard: React.FC<UrbanIndexCardProps> = ({ index }) => (
  <MetricShell Icon={Compass} eyebrow='Urban Index'>
    <CircularProgress
      value={index.value}
      colorClassName='stroke-chart-3'
      label='Urban Index'
    />
    <p className='text-foreground mt-4 text-sm font-semibold'>{index.label}</p>
    <p className='text-muted-foreground mt-1 text-xs leading-relaxed'>
      {index.description}
    </p>
    <p className='text-muted-foreground mt-2 font-mono text-[11px]'>
      {index.density} amenities / mi²
    </p>
  </MetricShell>
);
