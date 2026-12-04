/**
 * Subtle PromptWars hackathon attribution footer badge.
 */
import { APP_BRANDING } from '../constants/appConfig';

/**
 * Renders the subtle glassmorphism hackathon attribution footer.
 *
 * @returns Footer element.
 */
export function FooterBadge() {
  return (
    <footer className="max-w-7xl mx-auto px-4 lg:px-8 pt-2 pb-8">
      <div className="border-t border-slate-800/70 pt-5 flex items-center justify-center">
        <div className="glass px-4 py-2 rounded-xl border border-slate-800/90 flex items-center gap-2 text-xs text-slate-400">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" aria-hidden="true" />
          <span>
            Built for <strong className="text-slate-200 font-semibold">{APP_BRANDING.FOOTER_EVENT}</strong>{' '}
            • {APP_BRANDING.FOOTER_CHALLENGE}{' '}
            <span className="text-indigo-300 font-medium">{APP_BRANDING.FOOTER_COLLEGE}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
