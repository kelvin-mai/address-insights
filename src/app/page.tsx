import { Compass } from 'lucide-react';
import Link from 'next/link';

import { FeatureSection } from '@/app/_components/features';
import { joinLabel } from '@/lib/utils';
import { EXAMPLES } from '@/lib/constants';
import { Badge } from '@/components/ui/badge';

import { AddressSearch } from './_components/address-search';
import { RecentSearches } from './_components/recent-searches';

export default function Home() {
  return (
    <main className='mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-8 sm:py-12'>
      <header className='mb-2 flex items-center gap-2'>
        <span className='bg-primary text-primary-foreground inline-flex size-8 items-center justify-center rounded-lg'>
          <Compass className='size-5' aria-hidden='true' />
        </span>
        <span className='text-foreground text-sm font-semibold tracking-tight'>
          Address Insights
        </span>
      </header>

      <section className='mt-5'>
        <h1 className='text-foreground text-4xl font-semibold tracking-tight text-balance sm:text-5xl'>
          What&apos;s it like to live here?
        </h1>
        <p className='text-muted-foreground mt-3 max-w-xl text-base leading-relaxed text-pretty'>
          Type any street address to see its walkability, drivability, and how
          urban it feels - with a live map of the amenities that shape everyday
          life nearby.
        </p>

        <div className='mt-6'>
          <AddressSearch />
        </div>

        <div className='flex-warp mt-3 flex items-center gap-2'>
          <span className='text-muted-foreground text-xs'>Try: </span>
          {EXAMPLES.map((ex) => (
            <Badge
              key={ex.primary}
              variant='secondary'
              render={
                <Link
                  href={`/insights?lat=${ex.lat.toFixed(6)}&lon=${ex.lon.toFixed(6)}&q=${encodeURIComponent(joinLabel(ex))}`}
                >
                  {joinLabel(ex)}
                </Link>
              }
            />
          ))}
        </div>
      </section>

      <FeatureSection />
      <RecentSearches />
    </main>
  );
}
