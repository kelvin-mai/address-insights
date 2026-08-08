'use client';

import { ErrorCard } from '@/components/common/error-card';

export default function InsightsError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <main className='mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-4 py-20'>
      <ErrorCard
        title="We couldn't load this page"
        message='This might be an invalid link, or the mapping data service may be busy. Try again, or start a new search.'
        onRetry={retry}
      />
    </main>
  );
}
