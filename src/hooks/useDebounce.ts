/**
 * Generic React debounce hook to eliminate redundant re-renders and parsing
 * during rapid keyboard input.
 */
import { useEffect, useState } from 'react';

/**
 * Returns a debounced copy of the supplied value that updates after delayMs of inactivity.
 *
 * @param value - Rapidly changing input value.
 * @param delayMs - Debounce delay in milliseconds.
 * @returns Debounced value.
 */
export function useDebounce<T>(value: T, delayMs: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [value, delayMs]);

  return debouncedValue;
}
