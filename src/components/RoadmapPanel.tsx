/**
 * Block 2: Dynamic 4-Phase Career Roadmap panel with alternative track pivot toggle.
 */
import type { RoadmapPhase, RoadmapStatus } from '../types/career';

const STATUS_BADGE_CLASSES: Record<RoadmapStatus, string> = {
  Completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'In Progress': 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  Upcoming: 'bg-slate-800 text-slate-400 border-slate-700',
  Locked: 'bg-slate-800 text-slate-400 border-slate-700',
};

export interface RoadmapPanelProps {
  roadmap: readonly RoadmapPhase[];
  isAltTrack: boolean;
  onToggleAlternativePath: () => void;
}

/**
 * Renders Block 2 (Dynamic Roadmap) displaying progressive career milestones.
 *
 * @param props - Roadmap phases, track toggle state, and pivot callback.
 * @returns Accessible tabpanel section element.
 */
export function RoadmapPanel({
  roadmap,
  isAltTrack,
  onToggleAlternativePath,
}: RoadmapPanelProps) {
  return (
    <section
      id="panel-roadmap"
      role="tabpanel"
      aria-labelledby="tab-roadmap"
      className="space-y-6"
    >
      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono text-indigo-400 uppercase">
            Block 2 • Adaptive Milestone Engine
          </span>
          <h2 className="text-2xl font-extrabold text-white mt-1">
            Your 4-Phase Career Trajectory
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Every completed milestone automatically unlocks higher-tier internships in Opportunity
            Radar.
          </p>
        </div>
        <button
          type="button"
          aria-pressed={isAltTrack}
          onClick={onToggleAlternativePath}
          className="px-4 py-2.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 text-xs font-bold transition cursor-pointer"
        >
          {isAltTrack ? '↩ Restore Primary Track' : '🔀 Pivot / Alternative Track'}
        </button>
      </div>

      {roadmap.length === 0 ? (
        <div className="glass rounded-2xl p-6 text-center text-sm text-slate-400">
          No roadmap milestones available for this profile yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {roadmap.map((item, idx) => (
            <div key={`${item.phase}-${idx}`} className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">{item.phase}</span>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                    STATUS_BADGE_CLASSES[item.status]
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <h3 className="font-bold text-lg text-white">
                {idx + 1}. {item.title}
              </h3>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.skills.map((skill) => (
                  <span
                    key={skill}
                    className="text-xs px-2.5 py-1 rounded-lg bg-slate-900/90 text-slate-300 border border-slate-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
