'use client';

import * as React from 'react';

import { DEBOUNCE_MS } from '@/lib/constants';

type DebouncedFn<Args extends unknown[]> = (...args: Args) => void;

export const useDebouncedCallback = <Args extends unknown[]>(
  callback: DebouncedFn<Args>,
  delay: number = DEBOUNCE_MS,
): [DebouncedFn<Args>, () => void] => {
  const callbackRef = React.useRef(callback);
  React.useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancel = React.useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const debounced = React.useCallback<DebouncedFn<Args>>(
    (...args) => {
      cancel();
      timeoutRef.current = setTimeout(
        () => callbackRef.current(...args),
        delay,
      );
    },
    [cancel, delay],
  );

  React.useEffect(() => cancel, [cancel]);

  return [debounced, cancel];
};
