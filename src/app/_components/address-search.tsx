'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Loader2, MapPin, Search } from 'lucide-react';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import { Popover, PopoverContent } from '@/components/ui/popover';
import { useAbortableCallback } from '@/hooks/use-abortable-callback';
import { useDebouncedCallback } from '@/hooks/use-debounce';
import { searchAddress } from '@/services/nominatum';
import { joinLabel } from '@/lib/utils';
import { MIN_QUERY_LENGTH } from '@/lib/constants';
import type { Address } from '@/types/address';

export const AddressSearch: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const anchorRef = useRef<HTMLDivElement>(null);

  const [runSearch, loading, abortSearch] = useAbortableCallback(
    async (signal, query: string) => {
      const results = await searchAddress(query, 5, signal);
      setAddresses(results);
      setOpen(results.length > 0);
    },
  );

  const [debouncedSearch, cancelDebouncedSearch] =
    useDebouncedCallback(runSearch);

  const handleValueChange = (next: string) => {
    setValue(next);

    const trimmed = next.trim();
    if (trimmed.length < MIN_QUERY_LENGTH) {
      cancelDebouncedSearch();
      abortSearch();
      setAddresses([]);
      setOpen(false);
      return;
    }

    debouncedSearch(trimmed);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <InputGroup ref={anchorRef}>
        <InputGroupInput
          placeholder='Enter a street address...'
          onChange={(e) => handleValueChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && runSearch(value.trim())}
          value={value}
          autoFocus
        />
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupAddon align='inline-end'>
          <InputGroupButton
            variant='default'
            onClick={() => runSearch(value.trim())}
          >
            {loading ? (
              <Loader2 className='animate-spin' />
            ) : (
              <span>Search</span>
            )}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      <PopoverContent
        anchor={anchorRef}
        align='start'
        sideOffset={8}
        initialFocus={false}
        className='w-(--anchor-width) p-1'
      >
        {addresses.map((address) => (
          <Link
            key={address.osmId}
            href={`/insights?lat=${address.lat}&lon=${address.lon}&q=${encodeURIComponent(joinLabel(address))}`}
            onClick={() => setOpen(false)}
            className='hover:bg-accent hover:text-accent-foreground flex items-start gap-2 rounded-md px-2.5 py-2 text-sm'
          >
            <MapPin className='text-muted-foreground mt-0.5 size-4 shrink-0' />
            <span className='min-w-0 flex-1'>
              <span className='block truncate font-medium'>
                {address.primary}
              </span>
              {address.secondary && (
                <span className='text-muted-foreground block truncate text-xs'>
                  {address.secondary}
                </span>
              )}
            </span>
          </Link>
        ))}
      </PopoverContent>
    </Popover>
  );
};
