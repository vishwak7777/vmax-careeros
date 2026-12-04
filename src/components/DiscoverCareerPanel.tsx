/**
 * Block 1: Discover Career panel connecting student stage and current skills
 * to ranked career tracks with debounced search and 1-click roadmap & weekly sync.
 */
import { memo, useMemo, useState } from 'react';
import { INPUT_LIMITS, REQUEST_CONFIG } from '../constants/appConfig';
import { CAREER_TRACKS } from '../data/careerTracks';
import { useDebounce } from '../hooks/useDebounce';
import type { CareerTrackOption } from '../types/career';
import { sanitizePlainText } from '../utils/security';

export interface DiscoverCareerPanelProps {
  studentName: string;
  studentStage: string;
  studentSkills: readonly string[];
  onAdoptTrack: (track: CareerTrackOption) => void;
}

/**
 * Computes a deterministic skill-overlap match percentage between student skills and a career track.
 *
 * @param studentSkills - Verified skills on the active profile.
 * @param track - Candidate CareerTrackOption.
 * @returns Match score between 58 and 97 and lists of matched/missing skills.
 */
function scoreTrackFit(studentSkills: readonly string[], track: CareerTrackOption) {
  const normalizedStudent = studentSkills.map((s) => s.toLowerCase());
  const matched: string[] = [];
  const missing: string[] = [];

  for (const reqSkill of track.coreSkills) {
    const reqLower = reqSkill.toLowerCase();
    const hasSkill = normalizedStudent.some(
      (s) => s.includes(reqLower) || reqLower.includes(s)
    );
    if (hasSkill) {
      matched.push(reqSkill);
    } else {
      missing.push(reqSkill);
    }
  }

  const ratio = track.coreSkills.length > 0 ? matched.length / track.coreSkills.length : 0;
  const matchPct = Math.min(97, Math.max(58, Math.round(58 + ratio * 39)));
  return { matchPct, matched, missing };
}

/**
 * Renders Block 1 (Discover Career) allowing students to explore matched career paths
 * and lock their chosen track into Block 2 Roadmap & Block 8 Weekly Action Plan.
 *
 * @param props - Active student details and track adoption handler.
 * @returns Accessible tabpanel section element.
 */
export const DiscoverCareerPanel = memo(function DiscoverCareerPanel({
  studentName,
  studentStage,
  studentSkills,
  onAdoptTrack,
}: DiscoverCareerPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, REQUEST_CONFIG.DEBOUNCE_DELAY_MS);

  const rankedTracks = useMemo(() => {
    const cleanQuery = sanitizePlainText(debouncedQuery, INPUT_LIMITS.MAX_NAME_LENGTH).toLowerCase();

    return CAREER_TRACKS.map((track) => ({
      track,
      ...scoreTrackFit(studentSkills, track),
    }))
      .filter(({ track }) => {
        if (!cleanQuery) {
          return true;
        }
        const haystack = `${track.title} ${track.tagline} ${track.coreSkills.join(' ')}`.toLowerCase();
        return haystack.includes(cleanQuery);
      })
      .sort((a, b) => b.matchPct - a.matchPct);
  }, [debouncedQuery, studentSkills]);

  return (
    <section
      id="panel-discover"
      role="tabpanel"
      aria-labelledby="tab-discover"
      className="space-y-6"
    >
      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono text-sky-400 uppercase">
            Block 1 • Discover Career &amp; Stream Intelligence
          </span>
          <h2 className="text-2xl font-extrabold text-white mt-1">
            Career Path Explorer for {studentName.split(' ')[0]}
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            Matched against your <strong className="text-white">{studentStage}</strong> profile and
            verified skills. Adopting any track updates Block 2 Roadmap and Block 8 Weekly Plan.
          </p>
        </div>
        <div className="w-full md:w-64">
          <label htmlFor="discover-track-search" className="sr-only">
            Filter career tracks by role or skill
          </label>
          <input
            id="discover-track-search"
            type="search"
            aria-label="Filter career tracks by role or skill"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter tracks (e.g., AI, Python, Systems)..."
            className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {rankedTracks.length === 0 ? (
        <div className="glass rounded-2xl p-6 text-center text-sm text-slate-300">
          No career tracks matched &ldquo;{sanitizePlainText(debouncedQuery, 60)}&rdquo;. Try clearing
          the filter to explore all paths.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {rankedTracks.map(({ track, matchPct, matched, missing }) => (
            <article
              key={track.id}
              className="glass-card rounded-2xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    {matchPct}% Skill Fit
                  </span>
                  <span className="text-[11px] font-mono text-slate-300">{track.growthOutlook}</span>
                </div>

                <div>
                  <h3 className="font-bold text-lg text-white">{track.title}</h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{track.tagline}</p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    Core Skill Alignment
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {matched.map((skill) => (
                      <span
                        key={skill}
                        className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      >
                        ✓ {skill}
                      </span>
                    ))}
                    {missing.map((skill) => (
                      <span
                        key={skill}
                        className="text-[11px] px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700"
                      >
                        + {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                aria-label={`Lock ${track.title} into Roadmap and Weekly Plan`}
                onClick={() => onAdoptTrack(track)}
                className="w-full py-2.5 rounded-xl bg-indigo-600/25 hover:bg-indigo-600 text-indigo-100 hover:text-white text-xs font-bold border border-indigo-500/40 transition cursor-pointer"
              >
                🧭 Lock Track into Block 2 Roadmap &amp; Block 8 Plan
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
});
