import { buttonVariants } from '@/components/ui/button';
import { Compass } from 'lucide-react';
import Link from 'next/link';

import { FeatureSection } from '@/app/_components/features';

export default function Home() {
  return (
    <main className='mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-5 sm:py-20'>
      <header className='mb-2 flex items-center gap-2'>
        <span className='bg-primary text-primary-foreground inline-flex size-8 items-center justify-center rounded-lg'>
          <Compass className='size-5' aria-hidden='true' />
        </span>
        <span className='text-foreground text-sm font-semibold tracking-tight'>
          Address Insights
        </span>
      </header>

      <section className='mt-8'>
        <h1 className='text-foreground text-4xl font-semibold tracking-tight text-balance sm:text-5xl'>
          What&apos;s it like to live here?
        </h1>
        <p className='text-muted-foreground mt-4 max-w-xl text-base leading-relaxed text-pretty'>
          Type any street address to see its walkability, drivability, and how
          urban it feels - with a live map of the amenities that shape everyday
          life nearby.
        </p>

        <div className='mt-8'>
          <Link href='/insights' className={buttonVariants()}>
            Temp
          </Link>
        </div>
      </section>

      <FeatureSection />
    </main>
  );
}
