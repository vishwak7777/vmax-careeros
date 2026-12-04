/**
 * Block 5: Opportunity Radar panel ranking matched hackathons and internships
 * with AI gap analysis and 1-click 5-day prep sprint injection.
 */
import type { OpportunityItem } from '../types/career';

export interface OpportunityRadarPanelProps {
  opportunities: readonly OpportunityItem[];
  onPrepOpportunity: (idx: number) => void;
}

/**
 * Renders Block 5 (Opportunity Radar) with ranked opportunities and prep sprint buttons.
 *
 * @param props - Matched opportunities list and prep sprint callback.
 * @returns Accessible tabpanel section element.
 */
export function OpportunityRadarPanel({
  opportunities,
  onPrepOpportunity,
}: OpportunityRadarPanelProps) {
  return (
    <section
      id="panel-opportunities"
      role="tabpanel"
      aria-labelledby="tab-opportunities"
      className="space-y-6"
    >
      <div className="glass-card rounded-2xl p-6">
        <span className="text-xs font-mono text-amber-400 uppercase">
          Block 5 • Live Opportunity Matching
        </span>
        <h2 className="text-2xl font-extrabold text-white mt-1">
          Matched Hackathons &amp; Internships
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Ranked by your real-time skill match score with 1-click 5-day preparation sprints.
        </p>
      </div>

      {opportunities.length === 0 ? (
        <div className="glass rounded-2xl p-6 text-center text-sm text-slate-400">
          No matched opportunities listed for this profile yet.
        </div>
      ) : (
        <div className="space-y-4">
          {opportunities.map((op, idx) => (
            <div
              key={`${op.title}-${idx}`}
              className="glass-card rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    {op.match}% Match
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {op.type} • {op.deadline}
                  </span>
                </div>
                <h3 className="font-bold text-lg text-white">{op.title}</h3>
                <p className="text-xs text-slate-300">
                  <strong className="text-amber-300">AI Gap Analysis:</strong> {op.gap}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onPrepOpportunity(idx)}
                className="shrink-0 px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 text-xs font-bold transition cursor-pointer"
              >
                ⚡ 1-Click 5-Day Prep Sprint
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
