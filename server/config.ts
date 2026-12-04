/**
 * Centralized server configuration, limits, rate-limiting settings, and Gemini model constants.
 */
export const SERVER_CONFIG = {
  DEFAULT_PORT: 3000,
  HOST: '0.0.0.0',
  JSON_BODY_LIMIT: '100kb',
  GEMINI_MODEL: 'gemini-4-hydrogen',
  GEMINI_USER_AGENT: 'aistudio-build',
} as const;

export const SERVER_INPUT_LIMITS = {
  PROMPT_MAX: 1_000,
  NAME_MAX: 100,
  STAGE_MAX: 100,
  GOAL_MAX: 300,
  HOURS_MAX: 30,
  SKILL_MAX: 48,
  SKILLS_MAX_ITEMS: 15,
  README_MAX: 1_500,
} as const;

export const RATE_LIMIT_CONFIG = {
  WINDOW_MS: 60_000,
  AGENT_MAX_REQUESTS: 20,
  PROFILE_GEN_MAX_REQUESTS: 10,
  MAX_TRACKED_CLIENTS: 5_000,
} as const;

export const ALLOWED_EDUCATION_STAGES = new Set<string>([
  'Class 10',
  'Class 12',
  'B.Tech 1st Year',
  'B.Tech 2nd Year',
  'B.Tech 3rd Year',
  'B.Tech Final Year',
]);

export const SAFE_ERROR_MESSAGES = {
  INVALID_JSON_CONTENT_TYPE: 'Requests to this endpoint must use Content-Type: application/json.',
  RATE_LIMITED: 'Too many AI requests from this client. Please wait a moment and try again.',
  MISSING_PROMPT: 'Prompt is required and must contain non-empty text.',
  MISSING_PROFILE_FIELDS:
    'Valid name, education stage, current skills, and career goal are required.',
  AI_NOT_CONFIGURED:
    'Live Gemini AI is not configured yet. Add GEMINI_API_KEY in Settings > Secrets, or switch to Smart Demo Mode.',
  AI_AUTH_ERROR:
    'The configured Gemini API key could not be authenticated. Please check Settings > Secrets.',
  AI_QUOTA_ERROR:
    'Gemini API rate limit or quota reached. Please wait briefly or switch to Smart Demo Mode.',
  AI_EMPTY_RESPONSE: 'The AI service returned an empty response. Please try again.',
  AI_UPSTREAM_ERROR:
    'Unable to complete the AI request right now. Please try again or switch to Smart Demo Mode.',
} as const;
