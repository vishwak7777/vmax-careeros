/**
 * Accessible floating toast status banner for CareerOS feedback notifications.
 */
export interface ToastNotificationProps {
  message: string;
  visible: boolean;
}

/**
 * Renders an accessible ARIA live-region toast notification.
 *
 * @param props - Toast message and visibility flag.
 * @returns Toast container element.
 */
export function ToastNotification({ message, visible }: ToastNotificationProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 transform transition-all duration-300 glass px-5 py-3 rounded-xl border-emerald-500/40 flex items-center gap-3 shadow-2xl ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'
      }`}
    >
      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" aria-hidden="true" />
      <span className="text-sm font-medium text-emerald-200">{message}</span>
    </div>
  );
}
