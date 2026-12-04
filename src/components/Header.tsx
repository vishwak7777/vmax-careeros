/**
 * Top glassmorphism navigation header with skip link, branding, 1-click Live Demo launcher,
 * profile selector, custom profile creation trigger, and AI mode toggle.
 */
import { memo } from 'react';
import { APP_BRANDING } from '../constants/appConfig';
import type { PersonaKey, PersonaOption } from '../types/career';

export interface HeaderProps {
  currentKey: PersonaKey;
  profileOptions: readonly PersonaOption[];
  liveAiMode: boolean;
  isOnline: boolean;
  isDemoActive: boolean;
  onSwitchPersona: (key: PersonaKey) => void;
  onOpenCreateModal: () => void;
  onStartLiveDemo: () => void;
  onToggleAiMode: () => void;
}

/**
 * Renders the sticky top navigation bar for CareerOS with WCAG AA skip-to-content support.
 *
 * @param props - Active persona state and header action callbacks.
 * @returns Header element.
 */
export const Header = memo(function Header({
  currentKey,
  profileOptions,
  liveAiMode,
  isOnline,
  isDemoActive,
  onSwitchPersona,
  onOpenCreateModal,
  onStartLiveDemo,
  onToggleAiMode,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 glass border-b border-slate-800/80 px-4 lg:px-8 py-3.5">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-indigo-600 focus:text-white focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>

      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-emerald-400 p-[1px] shadow-lg shadow-indigo-500/25">
            <div className="w-full h-full bg-slate-950 rounded-[11px] flex items-center justify-center font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400 text-lg">
              OS
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-lg tracking-tight text-white">
                Career<span className="text-indigo-400">OS</span>
              </h1>
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-200 border border-indigo-500/35">
                {APP_BRANDING.VERSION_TAG}
              </span>
            </div>
            <p className="text-xs text-slate-300 hidden sm:block">{APP_BRANDING.TAGLINE}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700">
            <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
            <label
              htmlFor="active-profile-select"
              className="text-xs text-slate-300 hidden xl:inline"
            >
              Active Profile:
            </label>
            <select
              id="active-profile-select"
              aria-label="Active Student Profile"
              value={currentKey}
              onChange={(e) => onSwitchPersona(e.target.value as PersonaKey)}
              className="bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer max-w-[185px] sm:max-w-[235px] truncate"
            >
              {profileOptions.map((opt) => (
                <option key={opt.key} value={opt.key} className="bg-slate-900 text-white">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            aria-label="+ Create Custom Student Profile"
            onClick={onOpenCreateModal}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600/30 hover:bg-indigo-600/45 text-indigo-100 border border-indigo-400/50 shadow-sm shadow-indigo-600/20 transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>+ Create Custom Student Profile</span>
          </button>

          <button
            type="button"
            aria-pressed={isDemoActive}
            aria-label="Launch Class 10 to First Job Live Demo"
            onClick={onStartLiveDemo}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
              isDemoActive
                ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg shadow-emerald-600/30'
                : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border-emerald-400/45'
            }`}
          >
            <span aria-hidden="true">▶</span>
            <span>Class 10 → First Job Live Demo</span>
          </button>

          <button
            type="button"
            aria-label="Toggle between Live Gemini AI and Smart Demo Mode"
            onClick={onToggleAiMode}
            title="Click to toggle between Live Gemini AI and Smart Demo Mode"
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800/90 hover:bg-slate-700 text-slate-100 border border-slate-600 transition flex items-center gap-1.5 cursor-pointer"
          >
            <span
              aria-hidden="true"
              className={`w-2 h-2 rounded-full ${
                !isOnline
                  ? 'bg-rose-400'
                  : liveAiMode
                    ? 'bg-emerald-400 animate-pulse'
                    : 'bg-amber-400'
              }`}
            />
            <span>
              {!isOnline
                ? 'Offline (Smart Mode)'
                : liveAiMode
                  ? 'Live Gemini Connected'
                  : 'Smart Demo Mode'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
});
