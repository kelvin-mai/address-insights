import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function Insights() {
  return (
    <main className='mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12'>
      <Link
        href='/'
        className='text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm transition'
      >
        <ArrowLeft className='size-4' aria-hidden='true' />
        <span>New Search</span>
      </Link>

      <div className='mt-6 space-y-8'>
        <div className='border-border bg-card rounded-2xl border p-10 text-center'>
          <h1 className='text-foreground text-lg font-semibold'>
            We couldn&apos;t read that location
          </h1>
          <p className='text-muted-foreground mt-2 text-sm'>
            The link is missing valid coordinates. Start a new search to
            generate fresh insights.
          </p>
          <Link href='/' className={cn(buttonVariants(), 'mt-6')}>
            Search an address
          </Link>
        </div>
      </div>
    </main>
  );
}
