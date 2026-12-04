/**
 * Custom React hook managing transient toast notifications with guaranteed timer cleanup.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { REQUEST_CONFIG } from '../constants/appConfig';

export interface ToastState {
  message: string;
  visible: boolean;
  showToast: (message: string) => void;
}

/**
 * Provides toast visibility state and a stable trigger callback that auto-dismisses cleanly.
 *
 * @returns Toast message, visibility flag, and showToast trigger function.
 */
export function useToast(): ToastState {
  const [message, setMessage] = useState('Action synced to CareerOS Agent');
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((nextMessage: string) => {
    setMessage(nextMessage);
    setVisible(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setVisible(false);
      timerRef.current = null;
    }, REQUEST_CONFIG.TOAST_DURATION_MS);
  }, []);

  return { message, visible, showToast };
}
