/**
 * Accessible dark-glassmorphism modal for creating a custom student profile.
 * Supports input sanitization, offline handling, request cancellation, and live/smart generation.
 */
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Sparkles, UserPlus, X } from 'lucide-react';
import { EDUCATION_STAGES, INPUT_LIMITS, REQUEST_CONFIG } from '../constants/appConfig';
import { useDebounce } from '../hooks/useDebounce';
import { CareerApiError, generateLiveAiProfile } from '../services/careerApi';
import type { EducationStage, PersonaProfile } from '../types/career';
import {
  generateSmartStudentProfile,
  getDefaultHoursForStage,
} from '../utils/profileGenerator';
import {
  parseSkillsInput,
  sanitizePlainText,
  validateCustomProfileForm,
} from '../utils/security';

export interface CreateProfileModalProps {
  isOpen: boolean;
  liveAiMode: boolean;
  isOnline: boolean;
  onClose: () => void;
  onProfileCreated: (profile: PersonaProfile, generatedWithLiveAi: boolean) => void;
}

const DEFAULT_STAGE: EducationStage = 'B.Tech 2nd Year';

/**
 * Renders the Custom Student Profile creation modal dialog.
 *
 * @param props - Modal visibility, AI/network state, close handler, and creation callback.
 * @returns Modal overlay when open, or null when closed.
 */
export function CreateProfileModal({
  isOpen,
  liveAiMode,
  isOnline,
  onClose,
  onProfileCreated,
}: CreateProfileModalProps) {
  const [name, setName] = useState('');
  const [stage, setStage] = useState<EducationStage>(DEFAULT_STAGE);
  const [skillsText, setSkillsText] = useState('');
  const [goal, setGoal] = useState('');
  const [hours, setHours] = useState(() => getDefaultHoursForStage(DEFAULT_STAGE));
  const [hoursTouched, setHoursTouched] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const debouncedSkillsText = useDebounce(skillsText, REQUEST_CONFIG.DEBOUNCE_DELAY_MS);
  const previewSkills = useMemo(
    () => parseSkillsInput(debouncedSkillsText),
    [debouncedSkillsText]
  );

  useEffect(() => {
    if (!isOpen) {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isGenerating) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, [isOpen, isGenerating, onClose]);

  if (!isOpen) {
    return null;
  }

  const parsedSkills = parseSkillsInput(skillsText);
  const canUseLiveAi = liveAiMode && isOnline;

  const handleStageChange = (nextStage: EducationStage) => {
    setStage(nextStage);
    if (!hoursTouched) {
      setHours(getDefaultHoursForStage(nextStage));
    }
  };

  const resetForm = () => {
    setName('');
    setStage(DEFAULT_STAGE);
    setSkillsText('');
    setGoal('');
    setHours(getDefaultHoursForStage(DEFAULT_STAGE));
    setHoursTouched(false);
    setErrorMsg(null);
  };

  const handleInstantSmartGenerate = () => {
    const validationError = validateCustomProfileForm({
      name,
      stage,
      skills: parsedSkills,
      goal,
    });
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    const generated = generateSmartStudentProfile({
      name: sanitizePlainText(name, INPUT_LIMITS.MAX_NAME_LENGTH),
      stage,
      skills: parsedSkills,
      goal: sanitizePlainText(goal, INPUT_LIMITS.MAX_GOAL_LENGTH),
      hours:
        sanitizePlainText(hours, INPUT_LIMITS.MAX_HOURS_LENGTH) ||
        getDefaultHoursForStage(stage),
    });

    resetForm();
    onProfileCreated(generated, false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const validationError = validateCustomProfileForm({
      name,
      stage,
      skills: parsedSkills,
      goal,
    });
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    if (!canUseLiveAi) {
      handleInstantSmartGenerate();
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsGenerating(true);
    try {
      const profile = await generateLiveAiProfile(
        {
          name: sanitizePlainText(name, INPUT_LIMITS.MAX_NAME_LENGTH),
          stage,
          skills: parsedSkills,
          goal: sanitizePlainText(goal, INPUT_LIMITS.MAX_GOAL_LENGTH),
          hours:
            sanitizePlainText(hours, INPUT_LIMITS.MAX_HOURS_LENGTH) ||
            getDefaultHoursForStage(stage),
        },
        controller.signal
      );

      if (controller.signal.aborted) {
        return;
      }

      resetForm();
      onProfileCreated(profile, true);
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return;
      }
      setErrorMsg(
        error instanceof CareerApiError
          ? error.message
          : 'Could not reach Live Gemini AI right now. You can retry or generate instantly in Smart Mode.'
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsGenerating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-profile-title"
      onClick={() => {
        if (!isGenerating) {
          onClose();
        }
      }}
    >
      <div
        className="w-full max-w-xl glass-card rounded-2xl border border-indigo-500/35 shadow-2xl shadow-indigo-950/60 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-800/80 bg-gradient-to-r from-indigo-950/70 via-slate-900/90 to-emerald-950/40 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
              <UserPlus className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="create-profile-title"
                className="text-base font-extrabold text-white tracking-tight"
              >
                Create Custom Student Profile
              </h2>
              <p className="text-xs text-slate-400">
                Instantly generate a tailored Weekly Action Plan, Roadmap &amp; Project Studio
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="custom-name" className="block text-xs font-semibold text-slate-300">
                Student Name <span className="text-indigo-400">*</span>
              </label>
              <input
                id="custom-name"
                type="text"
                maxLength={INPUT_LIMITS.MAX_NAME_LENGTH}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Ananya Rao"
                className="w-full bg-slate-900/90 border border-slate-700/90 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="custom-stage" className="block text-xs font-semibold text-slate-300">
                Education Stage <span className="text-indigo-400">*</span>
              </label>
              <select
                id="custom-stage"
                value={stage}
                onChange={(e) => handleStageChange(e.target.value as EducationStage)}
                className="w-full bg-slate-900/90 border border-slate-700/90 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 transition cursor-pointer"
              >
                {EDUCATION_STAGES.map((option) => (
                  <option key={option} value={option} className="bg-slate-900">
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="custom-skills" className="block text-xs font-semibold text-slate-300">
                Current Skills <span className="text-indigo-400">*</span>
              </label>
              <span className="text-[11px] font-mono text-slate-500">Comma-separated</span>
            </div>
            <input
              id="custom-skills"
              type="text"
              required
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="e.g., Python, React, SQL, Machine Learning, Git"
              className="w-full bg-slate-900/90 border border-slate-700/90 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
            {previewSkills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1" aria-label="Parsed skills preview">
                {previewSkills.map((skill) => (
                  <span
                    key={skill}
                    className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-200 border border-indigo-500/35"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="custom-goal" className="block text-xs font-semibold text-slate-300">
              Career Goal <span className="text-indigo-400">*</span>
            </label>
            <textarea
              id="custom-goal"
              rows={2}
              maxLength={INPUT_LIMITS.MAX_GOAL_LENGTH}
              required
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g., Win national AI hackathons and land a Summer Software Engineering Internship"
              className="w-full bg-slate-900/90 border border-slate-700/90 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition resize-none"
            />
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-2.5">
              <label htmlFor="custom-hours" className="text-xs font-semibold text-slate-400">
                Weekly Budget:
              </label>
              <input
                id="custom-hours"
                type="text"
                maxLength={INPUT_LIMITS.MAX_HOURS_LENGTH}
                value={hours}
                onChange={(e) => {
                  setHoursTouched(true);
                  setHours(e.target.value);
                }}
                placeholder="12 hrs/week"
                className="w-32 bg-slate-900/90 border border-slate-700/90 rounded-lg px-2.5 py-1.5 text-xs font-mono text-indigo-300 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <span className="text-[11px] font-mono text-slate-400">
              Engine:{' '}
              <span className={canUseLiveAi ? 'text-emerald-400' : 'text-amber-300'}>
                {canUseLiveAi ? 'Live Gemini AI' : 'Instant Smart Engine'}
              </span>
            </span>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/35 text-xs text-rose-200 space-y-2"
            >
              <p>{errorMsg}</p>
              {canUseLiveAi && (
                <button
                  type="button"
                  onClick={handleInstantSmartGenerate}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-200 border border-amber-500/40 font-semibold transition cursor-pointer"
                >
                  Generate Instantly with Smart Engine Instead
                </button>
              )}
            </div>
          )}

          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>
                {isGenerating ? 'Generating Personalized CareerOS...' : 'Generate My CareerOS Plan'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
