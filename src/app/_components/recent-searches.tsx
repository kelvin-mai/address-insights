'use client';

import Link from 'next/link';
import { Clock, MapPin, Trash2, X } from 'lucide-react';

import { useRecentSearches } from '@/hooks/use-recent-searches';
import type { RecentSearch } from '@/types/address';
import { timeAgo } from '@/lib/utils';

const hrefFor = (entry: RecentSearch) =>
  `/insights?lat=${entry.lat}&lon=${entry.lon}&q=${encodeURIComponent(entry.label)}`;

export const RecentSearches: React.FC = () => {
  const { entries, remove, clear } = useRecentSearches();

  if (entries.length === 0) {
    return (
      <div className='border-border bg-card/50 mt-8 rounded-xl border border-dashed px-5 py-8 text-center'>
        <Clock
          className='text-muted-foreground mx-auto mb-2 size-5'
          aria-hidden='true'
        />
        <p className='text-muted-foreground text-sm'>
          Your recent address lookups will appear here.
        </p>
      </div>
    );
  }

  return (
    <section className='border-border bg-card mt-8 rounded-xl border'>
      <div className='border-border flex items-center justify-between border-b px-4 py-3'>
        <h2 className='text-foreground flex items-center gap-2 text-sm font-medium'>
          <Clock className='text-muted-foreground size-4' aria-hidden='true' />
          Recent searches
        </h2>
        <button
          type='button'
          onClick={clear}
          className='text-muted-foreground hover:bg-secondary hover:text-foreground inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs transition'
        >
          <Trash2 className='size-3.5' aria-hidden='true' />
          Clear
        </button>
      </div>
      <ul className='divide-border divide-y'>
        {entries.map((entry) => (
          <li
            key={`${entry.lat},${entry.lon}`}
            className='group flex items-center'
          >
            <Link
              href={hrefFor(entry)}
              className='hover:bg-secondary/50 flex min-w-0 flex-1 items-center gap-3 px-4 py-3 transition'
            >
              <MapPin
                className='text-primary size-4 shrink-0'
                aria-hidden='true'
              />
              <span className='min-w-0 flex-1'>
                <span className='text-foreground block truncate text-sm font-medium'>
                  {entry.primary || entry.label}
                </span>
                {entry.secondary && (
                  <span className='text-muted-foreground block truncate text-xs'>
                    {entry.secondary}
                  </span>
                )}
              </span>
              <time className='text-muted-foreground shrink-0 text-xs'>
                {timeAgo(entry.ts)}
              </time>
            </Link>
            <button
              type='button'
              onClick={() => remove(entry)}
              aria-label={`Remove ${entry.primary || entry.label} from recent searches`}
              className='text-muted-foreground hover:bg-secondary hover:text-foreground mr-2 cursor-pointer rounded-md p-1.5 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100'
            >
              <X className='size-4' aria-hidden='true' />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};
