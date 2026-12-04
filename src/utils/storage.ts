/**
 * Schema-validated, prototype-safe localStorage persistence for custom student profiles.
 */
import { INPUT_LIMITS, READINESS_CONFIG, STORAGE_KEYS } from '../constants/appConfig';
import type {
  OpportunityItem,
  PersonaProfile,
  ProjectBlueprint,
  RoadmapPhase,
  RoadmapStatus,
  TaskItem,
  TaskTag,
} from '../types/career';
import { sanitizePlainText } from './security';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_TAGS = new Set<TaskTag>(['LEARN', 'BUILD', 'APPLY']);
const VALID_STATUSES = new Set<RoadmapStatus>(['Completed', 'In Progress', 'Upcoming', 'Locked']);
const CUSTOM_KEY_PATTERN = /^custom_\d{1,20}$/;

/**
 * Validates and sanitizes an unknown record into a safe PersonaProfile object.
 *
 * @param candidate - Unknown parsed JSON object.
 * @returns Sanitized PersonaProfile, or null if required fields are missing or invalid.
 */
export function normalizeStoredProfile(candidate: unknown): PersonaProfile | null {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    return null;
  }

  const record = candidate as Record<string, unknown>;
  const name = sanitizePlainText(record.name, INPUT_LIMITS.MAX_NAME_LENGTH);
  const stage = sanitizePlainText(record.stage, INPUT_LIMITS.MAX_STAGE_LENGTH);
  const goal = sanitizePlainText(record.goal, INPUT_LIMITS.MAX_GOAL_LENGTH);
  const hours = sanitizePlainText(record.hours, INPUT_LIMITS.MAX_HOURS_LENGTH) || '12 hrs/week';

  if (!name || !stage || !goal) {
    return null;
  }

  const skills = Array.isArray(record.skills)
    ? record.skills
        .map((skill) => sanitizePlainText(skill, INPUT_LIMITS.MAX_SKILL_LENGTH))
        .filter(Boolean)
        .slice(0, INPUT_LIMITS.MAX_SKILLS_COUNT)
    : [];

  if (skills.length === 0) {
    return null;
  }

  const rawReadiness = typeof record.readiness === 'number' && Number.isFinite(record.readiness)
    ? record.readiness
    : 45;
  const readiness = Math.min(
    READINESS_CONFIG.MAX_PROFILE_READINESS,
    Math.max(READINESS_CONFIG.MIN_PROFILE_READINESS, Math.round(rawReadiness))
  );

  const tasks: TaskItem[] = Array.isArray(record.tasks)
    ? record.tasks
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .slice(0, 12)
        .map((item, idx) => {
          const rawTag = String(item.tag ?? 'BUILD') as TaskTag;
          return {
            id: typeof item.id === 'number' && Number.isFinite(item.id) ? item.id : idx + 1,
            tag: VALID_TAGS.has(rawTag) ? rawTag : 'BUILD',
            title: sanitizePlainText(item.title, 200) || 'Complete weekly milestone',
            time: sanitizePlainText(item.time, 24) || '2 hrs',
            done: Boolean(item.done),
          };
        })
    : [];

  const roadmap: RoadmapPhase[] = Array.isArray(record.roadmap)
    ? record.roadmap
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .slice(0, 6)
        .map((item, idx) => {
          const rawStatus = String(item.status ?? 'Upcoming') as RoadmapStatus;
          const phaseSkills = Array.isArray(item.skills)
            ? item.skills
                .map((s) => sanitizePlainText(s, INPUT_LIMITS.MAX_SKILL_LENGTH))
                .filter(Boolean)
                .slice(0, 6)
            : [];
          return {
            phase: sanitizePlainText(item.phase, 60) || `Phase ${idx + 1}`,
            title: sanitizePlainText(item.title, 120) || 'Career Milestone',
            status: VALID_STATUSES.has(rawStatus) ? rawStatus : 'Upcoming',
            skills: phaseSkills.length > 0 ? phaseSkills : skills.slice(0, 3),
          };
        })
    : [];

  const projects: ProjectBlueprint[] = Array.isArray(record.projects)
    ? record.projects
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .slice(0, 6)
        .map((item) => {
          const stack = Array.isArray(item.stack)
            ? item.stack
                .map((s) => sanitizePlainText(s, INPUT_LIMITS.MAX_SKILL_LENGTH))
                .filter(Boolean)
                .slice(0, 6)
            : [];
          return {
            title: sanitizePlainText(item.title, 140) || 'Portfolio Project',
            difficulty: sanitizePlainText(item.difficulty, 60) || 'Intermediate • 7 Days',
            stack: stack.length > 0 ? stack : skills.slice(0, 3),
            impact: sanitizePlainText(item.impact, 320) || 'Showcases practical execution.',
            readme: sanitizePlainText(item.readme, 1_500, true) || '# Project Overview',
          };
        })
    : [];

  const opportunities: OpportunityItem[] = Array.isArray(record.opportunities)
    ? record.opportunities
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .slice(0, 6)
        .map((item) => {
          const rawMatch = typeof item.match === 'number' && Number.isFinite(item.match)
            ? item.match
            : 80;
          return {
            title: sanitizePlainText(item.title, 140) || 'Matched Opportunity',
            type: sanitizePlainText(item.type, 80) || 'Hackathon / Internship',
            match: Math.min(99, Math.max(50, Math.round(rawMatch))),
            deadline: sanitizePlainText(item.deadline, 60) || 'Open Now',
            gap: sanitizePlainText(item.gap, 300) || 'Ship a live project to boost readiness.',
          };
        })
    : [];

  return {
    name,
    stage,
    goal,
    hours,
    readiness,
    skills,
    tasks,
    roadmap,
    projects,
    opportunities,
    isCustom: true,
  };
}

/**
 * Loads and validates custom student profiles from localStorage, ignoring malformed
 * or prototype-polluting entries.
 *
 * @returns Clean map of validated custom PersonaProfile entries.
 */
export function loadStoredCustomProfiles(): Record<string, PersonaProfile> {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.CUSTOM_PROFILES);
    if (!raw) {
      return {};
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    const result: Record<string, PersonaProfile> = {};
    let count = 0;

    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(key) || !CUSTOM_KEY_PATTERN.test(key)) {
        continue;
      }
      const normalized = normalizeStoredProfile(value);
      if (normalized) {
        result[key] = normalized;
        count += 1;
      }
      if (count >= INPUT_LIMITS.MAX_CUSTOM_PROFILES) {
        break;
      }
    }

    return result;
  } catch {
    return {};
  }
}

/**
 * Persists custom student profiles to localStorage with an upper cap on stored entries.
 *
 * @param profiles - Map of custom profiles keyed by custom PersonaKey.
 * @returns True if persistence succeeded, false if storage is unavailable or full.
 */
export function saveStoredCustomProfiles(
  profiles: Record<string, PersonaProfile>
): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  try {
    const entries = Object.entries(profiles)
      .filter(([key]) => !FORBIDDEN_KEYS.has(key) && CUSTOM_KEY_PATTERN.test(key))
      .slice(-INPUT_LIMITS.MAX_CUSTOM_PROFILES);
    const bounded = Object.fromEntries(entries);
    window.localStorage.setItem(STORAGE_KEYS.CUSTOM_PROFILES, JSON.stringify(bounded));
    return true;
  } catch {
    return false;
  }
}
