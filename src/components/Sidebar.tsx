/**
 * Left sidebar containing the Career Readiness progress ring card,
 * WCAG AA keyboard-navigable 5-module tab navigation (Blocks 8, 1, 2, 4, 5),
 * and verified skill stack display.
 */
import { memo, type KeyboardEvent } from 'react';
import { READINESS_CONFIG } from '../constants/appConfig';
import type { NavItemConfig, PersonaProfile, TabName } from '../types/career';

const NAV_ITEMS: readonly NavItemConfig[] = [
  { id: 'agent', icon: '🧠', label: 'Agent Command', block: 'BLOCK 8' },
  { id: 'discover', icon: '🧭', label: 'Discover Career', block: 'BLOCK 1' },
  { id: 'roadmap', icon: '🗺️', label: 'Dynamic Roadmap', block: 'BLOCK 2' },
  { id: 'projects', icon: '🚀', label: 'Project Studio', block: 'BLOCK 4' },
  { id: 'opportunities', icon: '🎯', label: 'Opportunity Radar', block: 'BLOCK 5' },
];

export interface SidebarProps {
  profile: PersonaProfile;
  activeTab: TabName;
  readinessPct: number;
  ringOffset: number;
  onSelectTab: (tab: TabName) => void;
}

/**
 * Renders the CareerOS left sidebar with readiness score, keyboard-navigable tabs, and skills card.
 *
 * @param props - Active student profile, computed readiness metrics, and tab change handler.
 * @returns Sidebar aside element.
 */
export const Sidebar = memo(function Sidebar({
  profile,
  activeTab,
  readinessPct,
  ringOffset,
  onSelectTab,
}: SidebarProps) {
  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % NAV_ITEMS.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + NAV_ITEMS.length) % NAV_ITEMS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = NAV_ITEMS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetTab = NAV_ITEMS[nextIndex];
      onSelectTab(targetTab.id);
      document.getElementById(`tab-${targetTab.id}`)?.focus();
    }
  };

  return (
    <aside className="lg:col-span-3 space-y-5" aria-label="Student Profile and Module Navigation">
      <div className="glass-card rounded-2xl p-5 relative overflow-hidden">
        <div
          className="absolute -right-6 -top-6 w-24 h-24 bg-indigo-500/20 rounded-full blur-2xl"
          aria-hidden="true"
        />
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Career Readiness
          </span>
          <span className="text-xs font-mono text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-md border border-emerald-500/30">
            {READINESS_CONFIG.WEEKLY_GAIN_LABEL}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div
            className="relative w-16 h-16 shrink-0 flex items-center justify-center"
            role="img"
            aria-label={`Career readiness score ${readinessPct} percent`}
          >
            <svg
              className="w-16 h-16 transform -rotate-90"
              viewBox="0 0 64 64"
              aria-hidden="true"
            >
              <circle
                cx="32"
                cy="32"
                r={READINESS_CONFIG.RING_RADIUS}
                stroke="#1e293b"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="32"
                cy="32"
                r={READINESS_CONFIG.RING_RADIUS}
                stroke="url(#grad)"
                strokeWidth="6"
                strokeDasharray={READINESS_CONFIG.RING_CIRCUMFERENCE}
                strokeDashoffset={ringOffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-700"
              />
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute font-extrabold text-sm text-white">{readinessPct}%</span>
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-base text-white truncate">{profile.name}</h2>
            <p className="text-[11px] font-medium text-indigo-300 mt-0.5 leading-snug">
              {profile.stage}
            </p>
            <p className="text-xs text-slate-300 line-clamp-2 mt-1 leading-relaxed">
              {profile.goal}
            </p>
          </div>
        </div>
      </div>

      <nav
        className="glass rounded-2xl p-2.5 space-y-1.5"
        role="tablist"
        aria-orientation="vertical"
        aria-label="CareerOS Modules"
      >
        {NAV_ITEMS.map((item, idx) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              tabIndex={isActive ? 0 : -1}
              aria-selected={isActive}
              aria-controls={`panel-${item.id}`}
              id={`tab-${item.id}`}
              onClick={() => onSelectTab(item.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={
                isActive
                  ? 'w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-left text-sm font-semibold bg-indigo-600/25 text-indigo-200 border border-indigo-400/40 transition cursor-pointer'
                  : 'w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-left text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/60 transition cursor-pointer'
              }
            >
              <span className="flex items-center gap-2.5">
                <span aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                  isActive ? 'bg-indigo-500/25 text-indigo-200' : 'bg-slate-800 text-slate-300'
                }`}
              >
                {item.block}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="glass rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Verified Skills
          </span>
          <span className="text-xs text-indigo-300 font-mono">{profile.hours}</span>
        </div>
        {profile.skills.length === 0 ? (
          <p className="text-xs text-slate-300">No skills added yet.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-slate-900 text-slate-100 border border-slate-700"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
});
