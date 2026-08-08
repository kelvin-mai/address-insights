'use client';

import { Check, Share2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../ui/button';

type ShareButtonProps = React.ComponentProps<typeof Button>;

export const ShareButton: React.FC<ShareButtonProps> = ({
  title,
  ...props
}) => {
  const [copied, setCopied] = useState(false);

  const onShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <Button {...props} onClick={onShare}>
      {copied ? (
        <>
          <Check className='size-4' aria-hidden='true' />
          Link copied
        </>
      ) : (
        <>
          <Share2 className='size-4' aria-hidden='true' />
          Share
        </>
      )}
    </Button>
  );
};
