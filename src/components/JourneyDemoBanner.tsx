/**
 * Interactive 4-stage "Class 10 -> First Job Live Demo" journey banner.
 * Enables hackathon judges in an Incognito browser to experience the complete
 * end-to-end CareerOS progression across Blocks 1, 2, 4, and 8 in one click.
 */
import { memo } from 'react';
import { ChevronLeft, ChevronRight, Play, Square, X } from 'lucide-react';
import { DEMO_JOURNEY_STEPS } from '../data/careerTracks';

export interface JourneyDemoBannerProps {
  activeStepIndex: number | null;
  isAutoPlaying: boolean;
  onSelectStep: (stepIndex: number) => void;
  onToggleAutoPlay: () => void;
  onExitDemo: () => void;
}

/**
 * Renders the guided Class 10 -> First Job journey stepper when Live Demo mode is active.
 *
 * @param props - Current demo step index, auto-play state, and step navigation callbacks.
 * @returns Accessible region banner when active, or null when inactive.
 */
export const JourneyDemoBanner = memo(function JourneyDemoBanner({
  activeStepIndex,
  isAutoPlaying,
  onSelectStep,
  onToggleAutoPlay,
  onExitDemo,
}: JourneyDemoBannerProps) {
  if (activeStepIndex === null) {
    return null;
  }

  const currentStep = DEMO_JOURNEY_STEPS[activeStepIndex] ?? DEMO_JOURNEY_STEPS[0];
  const isFirst = activeStepIndex <= 0;
  const isLast = activeStepIndex >= DEMO_JOURNEY_STEPS.length - 1;

  return (
    <section
      aria-label="Class 10 to First Job Live Demo Guide"
      className="max-w-7xl mx-auto px-4 lg:px-8 pt-5"
    >
      <div className="glass-card rounded-2xl p-4 sm:p-5 border border-emerald-500/40 bg-gradient-to-r from-indigo-950/90 via-slate-900/95 to-emerald-950/70 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                Live Demo • Step {currentStep.stepNumber} of {DEMO_JOURNEY_STEPS.length}
              </span>
              <span className="text-xs font-mono text-indigo-300">{currentStep.blockLabel}</span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-white">
              {currentStep.headline}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">{currentStep.narrative}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label="Previous demo stage"
              disabled={isFirst}
              onClick={() => onSelectStep(activeStepIndex - 1)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold border border-slate-700 transition flex items-center gap-1 cursor-pointer disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Prev</span>
            </button>

            <button
              type="button"
              aria-label="Next demo stage"
              disabled={isLast}
              onClick={() => onSelectStep(activeStepIndex + 1)}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-40"
            >
              <span>Next Stage</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-label={isAutoPlaying ? 'Pause auto-play demo' : 'Auto-play demo journey'}
              onClick={onToggleAutoPlay}
              className="px-3 py-1.5 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-200 border border-emerald-500/40 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
            >
              {isAutoPlaying ? (
                <>
                  <Square className="w-3 h-3" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3" aria-hidden="true" />
                  <span>Auto-Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-label="Exit live demo"
              onClick={onExitDemo}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700/80 transition cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <nav aria-label="Live Demo Journey Stages" className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {DEMO_JOURNEY_STEPS.map((step, index) => {
            const isCurrent = index === activeStepIndex;
            const isCompleted = index < activeStepIndex;
            return (
              <button
                key={step.stepNumber}
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => onSelectStep(index)}
                className={`px-3 py-2 rounded-xl text-left text-xs transition border cursor-pointer ${
                  isCurrent
                    ? 'bg-indigo-600/30 border-indigo-400 text-white font-bold'
                    : isCompleted
                      ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200 font-medium'
                      : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="block font-mono text-[10px] uppercase tracking-wider opacity-85">
                  {step.stageLabel}
                </span>
                <span className="block truncate mt-0.5">{step.blockLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
});
