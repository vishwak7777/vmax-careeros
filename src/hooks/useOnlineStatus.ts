/**
 * Custom React hook tracking browser online/offline connectivity with automatic listener cleanup.
 */
import { useEffect, useState } from 'react';

/**
 * Subscribes to browser online and offline events and returns current connectivity state.
 *
 * @returns True when the browser reports network connectivity, false when offline.
 */
export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
