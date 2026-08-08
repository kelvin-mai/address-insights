'use client';

import * as React from 'react';

import { cn } from '@/lib/utils';

type CircularProgressProps = {
  value: number;
  /** Tailwind `stroke-*` class for the progress arc, e.g. `stroke-chart-1`. */
  colorClassName: string;
  size?: number;
  strokeWidth?: number;
  label?: string;
};

export const CircularProgress: React.FC<CircularProgressProps> = ({
  value,
  colorClassName,
  size = 132,
  strokeWidth = 10,
  label,
}) => {
  const clamped = Math.max(0, Math.min(100, value));

  // Starts at 0 and animates up to the target value right after mount, so
  // the ring fills in rather than appearing pre-filled.
  const [animated, setAnimated] = React.useState(0);
  React.useEffect(() => {
    const raf = requestAnimationFrame(() => setAnimated(clamped));
    return () => cancelAnimationFrame(raf);
  }, [clamped]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - animated / 100);

  return (
    <div
      className='relative inline-flex items-center justify-center'
      style={{ width: size, height: size }}
      role='img'
      aria-label={`${label ? `${label}: ` : ''}${clamped} out of 100`}
    >
      <svg width={size} height={size} className='-rotate-90'>
        <circle
          className='stroke-secondary'
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill='none'
          strokeWidth={strokeWidth}
        />
        <circle
          className={cn(
            colorClassName,
            'transition-[stroke-dashoffset] duration-700 ease-out',
          )}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill='none'
          strokeWidth={strokeWidth}
          strokeLinecap='round'
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className='absolute inset-0 flex flex-col items-center justify-center'>
        <span className='text-foreground font-mono text-3xl font-semibold tabular-nums'>
          {clamped}
        </span>
        <span className='text-muted-foreground text-[10px] font-medium tracking-wide uppercase'>
          / 100
        </span>
      </div>
    </div>
  );
};
