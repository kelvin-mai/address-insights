// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { useLocalStorage } from '@/hooks/use-local-storage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('syncs from an existing localStorage value after mount', () => {
    window.localStorage.setItem('key', JSON.stringify('stored'));
    const { result } = renderHook(() => useLocalStorage('key', 'fallback'));
    expect(result.current[0]).toBe('stored');
  });

  it('falls back when localStorage has no value', () => {
    const { result } = renderHook(() =>
      useLocalStorage('missing-key', 'fallback'),
    );
    expect(result.current[0]).toBe('fallback');
  });

  it('persists updates to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('key', 'fallback'));
    act(() => {
      result.current[1]('updated');
    });
    expect(result.current[0]).toBe('updated');
    expect(window.localStorage.getItem('key')).toBe(JSON.stringify('updated'));
  });

  it('supports functional updates', () => {
    const { result } = renderHook(() => useLocalStorage<number>('count', 0));
    act(() => {
      result.current[1]((prev) => prev + 1);
    });
    expect(result.current[0]).toBe(1);
  });

  it('removes the value and resets to the fallback', () => {
    const { result } = renderHook(() => useLocalStorage('key', 'fallback'));
    act(() => {
      result.current[1]('updated');
    });
    act(() => {
      result.current[2]();
    });
    expect(result.current[0]).toBe('fallback');
    expect(window.localStorage.getItem('key')).toBeNull();
  });

  it('syncs across hook instances for the same key', () => {
    const { result: a } = renderHook(() =>
      useLocalStorage('shared', 'fallback'),
    );
    const { result: b } = renderHook(() =>
      useLocalStorage('shared', 'fallback'),
    );

    act(() => {
      a.current[1]('from-a');
    });

    expect(b.current[0]).toBe('from-a');
  });
});
