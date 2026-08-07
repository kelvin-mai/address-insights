'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Loader2, MapPin, Search } from 'lucide-react';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import { Popover, PopoverContent } from '@/components/ui/popover';
import { searchAddress } from '@/services/nominatum';
import { DEBOUNCE_MS, MIN_QUERY_LENGTH } from '@/lib/constants';
import type { Address } from '@/types/address';

export const AddressSearch: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const anchorRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runSearch = useCallback(async (query: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    try {
      const results = await searchAddress(query, 5, controller.signal);
      if (controller.signal.aborted) return;
      setAddresses(results);
      setOpen(results.length > 0);
    } catch (err) {
      if (!controller.signal.aborted) throw err;
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  const handleValueChange = (next: string) => {
    setValue(next);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const trimmed = next.trim();
    if (trimmed.length < MIN_QUERY_LENGTH) {
      abortRef.current?.abort();
      setLoading(false);
      setAddresses([]);
      setOpen(false);
      return;
    }

    debounceRef.current = setTimeout(() => runSearch(trimmed), DEBOUNCE_MS);
  };

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      abortRef.current?.abort();
    };
  }, []);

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
            href={`/insights?lat=${address.lat}&lon=${address.lon}&q=${encodeURIComponent(address.label)}`}
            onClick={() => setOpen(false)}
            className='hover:bg-accent hover:text-accent-foreground flex items-start gap-2 rounded-md px-2.5 py-2 text-sm'
          >
            <MapPin className='text-muted-foreground mt-0.5 size-4 shrink-0' />
            <span className='truncate'>{address.label}</span>
          </Link>
        ))}
      </PopoverContent>
    </Popover>
  );
};
