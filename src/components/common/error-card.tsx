import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type ErrorCardProps = {
  title: string;
  message: string;
  /** Omit for non-recoverable errors (e.g. a permanently broken link) — no retry button makes sense there. */
  onRetry?: () => void;
};

export const ErrorCard: React.FC<ErrorCardProps> = ({
  title,
  message,
  onRetry,
}) => (
  <div className='border-border bg-card rounded-2xl border p-10 text-center'>
    <h1 className='text-foreground text-lg font-semibold'>{title}</h1>
    <p className='text-muted-foreground mt-2 text-sm'>{message}</p>
    <div className='mt-6 flex items-center justify-center gap-3'>
      {onRetry && (
        <button
          type='button'
          onClick={onRetry}
          className={cn(buttonVariants(), 'cursor-pointer')}
        >
          Try again
        </button>
      )}
      <Link
        href='/'
        className={buttonVariants({ variant: onRetry ? 'outline' : 'default' })}
      >
        {onRetry ? 'New search' : 'Search an address'}
      </Link>
    </div>
  </div>
);
