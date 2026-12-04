/**
 * Centralized application constants for CareerOS.
 * Eliminates magic numbers, hardcoded URLs, and inline configuration strings.
 */

export const API_ENDPOINTS = {
  HEALTH: '/api/health',
  AGENT: '/api/agent',
  GENERATE_PROFILE: '/api/generate-profile',
} as const;

export const REQUEST_CONFIG = {
  HEALTH_TIMEOUT_MS: 5_000,
  AGENT_TIMEOUT_MS: 20_000,
  PROFILE_GENERATION_TIMEOUT_MS: 25_000,
  TOAST_DURATION_MS: 3_000,
  DEBOUNCE_DELAY_MS: 180,
  DEMO_AUTOPLAY_STEP_MS: 3_200,
} as const;

export const CACHE_CONFIG = {
  PREFIX: 'careeros_ai_cache_v1',
  DEFAULT_TTL_MS: 10 * 60 * 1_000,
  MAX_ENTRIES: 50,
} as const;

export const STORAGE_KEYS = {
  CUSTOM_PROFILES: 'careeros_custom_profiles_v1',
} as const;

export const INPUT_LIMITS = {
  MAX_NAME_LENGTH: 100,
  MAX_STAGE_LENGTH: 100,
  MAX_GOAL_LENGTH: 300,
  MAX_HOURS_LENGTH: 30,
  MAX_PROMPT_LENGTH: 1_000,
  MAX_SKILL_LENGTH: 48,
  MAX_SKILLS_COUNT: 15,
  MAX_CUSTOM_PROFILES: 20,
} as const;

export const READINESS_CONFIG = {
  RING_RADIUS: 26,
  RING_CIRCUMFERENCE: 163.36,
  MIN_BASE_READINESS: 18,
  BASE_OFFSET: 12,
  TASK_COMPLETION_WEIGHT: 28,
  MAX_READINESS_PCT: 98,
  MIN_PROFILE_READINESS: 25,
  MAX_PROFILE_READINESS: 85,
  WEEKLY_GAIN_LABEL: '+12% this wk',
} as const;

export const APP_BRANDING = {
  VERSION_TAG: 'Agent v2.6',
  TAGLINE: 'Autonomous Student Career Navigation System',
  FOOTER_EVENT: 'PromptWars',
  FOOTER_CHALLENGE: 'CareerOS Challenge by',
  FOOTER_COLLEGE: 'ACE Engineering College',
} as const;

export const EDUCATION_STAGES = [
  'Class 10',
  'Class 12',
  'B.Tech 1st Year',
  'B.Tech 2nd Year',
  'B.Tech 3rd Year',
  'B.Tech Final Year',
] as const;

export const STAGE_DEFAULT_HOURS: Record<(typeof EDUCATION_STAGES)[number], string> = {
  'Class 10': '6 hrs/week',
  'Class 12': '8 hrs/week',
  'B.Tech 1st Year': '10 hrs/week',
  'B.Tech 2nd Year': '14 hrs/week',
  'B.Tech 3rd Year': '16 hrs/week',
  'B.Tech Final Year': '18 hrs/week',
};

export const STAGE_BASE_READINESS: Record<(typeof EDUCATION_STAGES)[number], number> = {
  'Class 10': 30,
  'Class 12': 36,
  'B.Tech 1st Year': 38,
  'B.Tech 2nd Year': 46,
  'B.Tech 3rd Year': 56,
  'B.Tech Final Year': 68,
};

export const QUICK_AGENT_PROMPTS = [
  {
    id: 'behind',
    label: '⏳ I fell behind',
    prompt: 'I fell behind this week. Rebalance my schedule.',
  },
  {
    id: 'hackathon',
    label: '🏆 Hackathon ready?',
    prompt: 'Am I ready for a hackathon right now?',
  },
  {
    id: 'next-project',
    label: '💡 Next project',
    prompt: 'What project should I build next?',
  },
] as const;

export const ALT_ROADMAP_PHASE = {
  INDEX: 1,
  TITLE: 'Alternative Track: Data Science & Applied ML',
  SKILLS: ['Pandas & NumPy', 'Scikit-Learn', 'RAG Pipelines', 'Kaggle'] as string[],
} as const;

export const FRESH_PROJECT_TEMPLATE = {
  title: 'PlacementPulse — Live JD Skill Gap Analyzer',
  difficulty: 'Intermediate • 8 Days',
  stack: ['JavaScript', 'Tailwind CSS', 'Gemini Structured JSON'],
  impact: 'Parses any internship description and outputs a 7-day study checklist.',
  readme:
    '# PlacementPulse\nPaste any internship job description to extract missing skills and generate a custom prep sprint.',
} as const;

export const REOPTIMIZED_TASK_TEMPLATE = {
  tag: 'BUILD' as const,
  title: 'Record 60-Second Loom Video Demo of Your Latest GitHub Project',
  time: '1 hr',
  done: false,
} as const;
