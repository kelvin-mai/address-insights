'use client';

import * as React from 'react';

type AbortableFn<Args extends unknown[], Result> = (
  signal: AbortSignal,
  ...args: Args
) => Promise<Result>;

/**
 * Wraps an async function so each call aborts whichever call preceded it —
 * the previous request never gets to apply its (possibly stale) result once
 * a newer one has started. Exposes `loading` for the latest call only: an
 * aborted call's `finally` never flips it back off, so a superseded request
 * finishing late can't hide the fact that the newest one is still pending.
 */
export const useAbortableCallback = <Args extends unknown[], Result>(
  callback: AbortableFn<Args, Result>,
): [(...args: Args) => Promise<Result | undefined>, boolean, () => void] => {
  const callbackRef = React.useRef(callback);
  React.useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const [loading, setLoading] = React.useState(false);
  const controllerRef = React.useRef<AbortController | null>(null);

  const abort = React.useCallback(() => {
    controllerRef.current?.abort();
  }, []);

  const run = React.useCallback(async (...args: Args) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    try {
      const result = await callbackRef.current(controller.signal, ...args);
      return controller.signal.aborted ? undefined : result;
    } catch (err) {
      if (controller.signal.aborted) return undefined;
      throw err;
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  React.useEffect(() => abort, [abort]);

  return [run, loading, abort];
};
