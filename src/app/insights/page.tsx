import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ErrorCard } from '@/components/common/error-card';
import { DRIVE_RADIUS_METERS } from '@/lib/constants';
import { driveScore, urbanIndex, walkScore } from '@/lib/amenity';
import { first, hasValidCoordinates, splitLabel } from '@/lib/utils';
import { searchAmenities } from '@/services/overpass';

import { CategoryBreakdown } from './_components/category-breakdown';
import { Header } from './_components/header';
import { InsightsExplorer } from './_components/insights-explorer';
import { ScoreMetricCard, UrbanIndexCard } from './_components/metric-cards';

type PageProps = {
  searchParams: Promise<{
    lat?: string | string[];
    lon?: string | string[];
    q?: string | string[];
  }>;
};

type ParsedInsightsParams = {
  lat: number;
  lon: number;
  label: string;
  primary: string;
  secondary: string;
};

const parseInsightsSearchParams = async (
  searchParams: PageProps['searchParams'],
): Promise<ParsedInsightsParams | null> => {
  const params = await searchParams;
  const lat = Number.parseFloat(first(params.lat) ?? '');
  const lon = Number.parseFloat(first(params.lon) ?? '');
  const q = first(params.q);

  if (!hasValidCoordinates({ lat, lon })) {
    return null;
  }

  const label = q ?? `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
  return { lat, lon, label, ...splitLabel(label) };
};

export async function generateMetadata({
  searchParams,
}: PageProps): Promise<Metadata> {
  const parsed = await parseInsightsSearchParams(searchParams);
  if (!parsed) {
    return { title: 'Address Insights' };
  }

  const title = `${parsed.primary} · Address Insights`;
  return {
    title,
    description: `Walkability, drivability, and neighborhood insights for ${parsed.label}.`,
    openGraph: { title },
  };
}

function InsightsHeader({ parsed }: { parsed: ParsedInsightsParams }) {
  const { lat, lon, primary, secondary } = parsed;
  return (
    <Header
      primary={primary}
      secondary={secondary}
      coordinate={`${lat.toFixed(6)}, ${lon.toFixed(6)}`}
    />
  );
}

async function InsightsBody({ parsed }: { parsed: ParsedInsightsParams }) {
  const { lat, lon, label, primary, secondary } = parsed;

  let amenities: Awaited<ReturnType<typeof searchAmenities>> = [];
  let amenitiesFailed = false;
  try {
    amenities = await searchAmenities(lat, lon, DRIVE_RADIUS_METERS);
  } catch {
    amenitiesFailed = true;
  }

  return (
    <div className='mt-6 space-y-8'>
      {amenitiesFailed ? (
        <ErrorCard
          title="Couldn't load nearby amenities"
          message='The mapping data service may be busy. Try refreshing the page in a moment.'
        />
      ) : (
        <>
          <div className='grid gap-4 sm:grid-cols-3'>
            <ScoreMetricCard score={walkScore(amenities)} kind='walk' />
            <ScoreMetricCard score={driveScore(amenities)} kind='drive' />
            <UrbanIndexCard index={urbanIndex(amenities)} />
          </div>
          <InsightsExplorer
            center={{ lat, lon, label, primary, secondary }}
            amenities={amenities}
          />
          <CategoryBreakdown amenities={amenities} />
        </>
      )}
    </div>
  );
}

function InsightsBodySkeleton() {
  return (
    <div className='mt-6 space-y-8' aria-busy='true' aria-live='polite'>
      <div className='grid gap-4 sm:grid-cols-3'>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className='bg-secondary h-72 animate-pulse rounded-2xl'
          />
        ))}
      </div>
      <div className='grid gap-4 lg:grid-cols-5'>
        <div className='bg-secondary h-96 animate-pulse rounded-2xl lg:col-span-3 lg:h-[560px]' />
        <div className='bg-secondary h-72 animate-pulse rounded-2xl lg:col-span-2 lg:h-[560px]' />
      </div>
      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className='bg-secondary h-24 animate-pulse rounded-xl' />
        ))}
      </div>
    </div>
  );
}

export default async function Insights({ searchParams }: PageProps) {
  const parsed = await parseInsightsSearchParams(searchParams);

  if (!parsed) {
    throw new Error('Insights link is missing valid coordinates');
  }

  return (
    <main className='mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:py-12'>
      <Link
        href='/'
        className='text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm transition'
      >
        <ArrowLeft className='size-4' aria-hidden='true' />
        <span>New Search</span>
      </Link>

      <Suspense
        fallback={
          <div className='bg-secondary mt-6 h-20 w-2/3 animate-pulse rounded-xl' />
        }
      >
        <InsightsHeader parsed={parsed} />
      </Suspense>

      <Suspense fallback={<InsightsBodySkeleton />}>
        <InsightsBody parsed={parsed} />
      </Suspense>
    </main>
  );
}
