/**
 * Server-side application security utilities: security headers, sliding-window rate limiting,
 * input sanitization, prompt-injection delimiting, and safe upstream error classification.
 */
import type { NextFunction, Request, Response } from 'express';
import {
  ALLOWED_EDUCATION_STAGES,
  RATE_LIMIT_CONFIG,
  SAFE_ERROR_MESSAGES,
  SERVER_INPUT_LIMITS,
} from './config.ts';

const CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const HTML_TAG_REGEX = /<[^>]*>/g;

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  maxTrackedClients?: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  retryAfterSec: number;
  remaining: number;
}

export interface ValidatedAgentPayload {
  prompt: string;
  studentName: string;
  studentStage: string;
  studentGoal: string;
  skills: string[];
  completedCount: number;
  totalTasks: number;
}

export interface ValidatedProfilePayload {
  name: string;
  stage: string;
  goal: string;
  hours: string;
  skills: string[];
}

/**
 * Strips control characters, HTML tags, and excess whitespace from untrusted server input.
 *
 * @param value - Unknown incoming field value.
 * @param maxLength - Maximum allowed output length.
 * @param preserveNewlines - Keeps newline characters when formatting markdown READMEs.
 * @returns Sanitized plain text string.
 */
export function sanitizeServerText(
  value: unknown,
  maxLength: number,
  preserveNewlines = false
): string {
  if (typeof value !== 'string') {
    return '';
  }

  let cleaned = value.replace(CONTROL_CHARS_REGEX, '').replace(HTML_TAG_REGEX, '');
  if (preserveNewlines) {
    cleaned = cleaned.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim();
  } else {
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
  }

  return cleaned.slice(0, Math.max(0, maxLength));
}

/**
 * Sanitizes an unknown skill list into a bounded, deduplicated string array.
 *
 * @param value - Unknown skills array from request payload.
 * @returns Sanitized skills list capped at SKILLS_MAX_ITEMS.
 */
export function sanitizeSkillsList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const seen = new Set<string>();
  const skills: string[] = [];

  for (const item of value) {
    const cleaned = sanitizeServerText(item, SERVER_INPUT_LIMITS.SKILL_MAX);
    if (!cleaned) {
      continue;
    }
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      skills.push(cleaned);
    }
    if (skills.length >= SERVER_INPUT_LIMITS.SKILLS_MAX_ITEMS) {
      break;
    }
  }

  return skills;
}

/**
 * Validates and normalizes the request payload for POST /api/agent.
 *
 * @param body - Unknown parsed JSON request body.
 * @returns Validated payload or an error message string.
 */
export function validateAgentPayload(
  body: unknown
): { ok: true; data: ValidatedAgentPayload } | { ok: false; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: SAFE_ERROR_MESSAGES.MISSING_PROMPT };
  }

  const record = body as Record<string, unknown>;
  const prompt = sanitizeServerText(record.prompt, SERVER_INPUT_LIMITS.PROMPT_MAX);
  if (!prompt) {
    return { ok: false, error: SAFE_ERROR_MESSAGES.MISSING_PROMPT };
  }

  const studentName =
    sanitizeServerText(record.studentName, SERVER_INPUT_LIMITS.NAME_MAX) || 'Student';
  const studentStage =
    sanitizeServerText(record.studentStage, SERVER_INPUT_LIMITS.STAGE_MAX) || 'Student';
  const studentGoal = sanitizeServerText(record.studentGoal, SERVER_INPUT_LIMITS.GOAL_MAX);
  const skills = sanitizeSkillsList(record.skills);
  const completedCount =
    typeof record.completedCount === 'number' && Number.isFinite(record.completedCount)
      ? Math.max(0, Math.min(100, Math.round(record.completedCount)))
      : 0;
  const totalTasks =
    typeof record.totalTasks === 'number' && Number.isFinite(record.totalTasks)
      ? Math.max(0, Math.min(100, Math.round(record.totalTasks)))
      : 0;

  return {
    ok: true,
    data: {
      prompt,
      studentName,
      studentStage,
      studentGoal,
      skills,
      completedCount,
      totalTasks,
    },
  };
}

/**
 * Validates and normalizes the request payload for POST /api/generate-profile.
 *
 * @param body - Unknown parsed JSON request body.
 * @returns Validated profile generation input or an error message string.
 */
export function validateProfilePayload(
  body: unknown
): { ok: true; data: ValidatedProfilePayload } | { ok: false; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: SAFE_ERROR_MESSAGES.MISSING_PROFILE_FIELDS };
  }

  const record = body as Record<string, unknown>;
  const name = sanitizeServerText(record.name, SERVER_INPUT_LIMITS.NAME_MAX);
  const stage = sanitizeServerText(record.stage, SERVER_INPUT_LIMITS.STAGE_MAX);
  const goal = sanitizeServerText(record.goal, SERVER_INPUT_LIMITS.GOAL_MAX);
  const hours =
    sanitizeServerText(record.hours, SERVER_INPUT_LIMITS.HOURS_MAX) || '12 hrs/week';
  const skills = sanitizeSkillsList(record.skills);

  if (
    name.length < 2 ||
    !ALLOWED_EDUCATION_STAGES.has(stage) ||
    goal.length < 5 ||
    skills.length === 0
  ) {
    return { ok: false, error: SAFE_ERROR_MESSAGES.MISSING_PROFILE_FIELDS };
  }

  return {
    ok: true,
    data: { name, stage, goal, hours, skills },
  };
}

/**
 * Wraps untrusted user inputs inside explicit XML data blocks to reduce prompt injection risk.
 *
 * @param payload - Validated agent request payload.
 * @returns Structured prompt string separating student context from user query.
 */
export function buildSafeAgentPrompt(payload: ValidatedAgentPayload): string {
  return [
    '<student_context>',
    `Name: ${payload.studentName}`,
    `Education Stage: ${payload.studentStage}`,
    `Target Goal: ${payload.studentGoal}`,
    `Verified Skills: ${payload.skills.join(', ')}`,
    `Weekly Progress: ${payload.completedCount}/${payload.totalTasks} tasks completed`,
    '</student_context>',
    '<user_query>',
    payload.prompt,
    '</user_query>',
  ].join('\n');
}

/**
 * Maps internal or upstream Gemini errors to safe HTTP status codes and generic user messages
 * so internal stack traces, keys, or provider internals never leak to clients.
 *
 * @param error - Unknown error caught in an API route.
 * @returns Safe HTTP status code and client-facing error message.
 */
export function classifySafeApiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message.toLowerCase() : '';

  if (raw.includes('api_key_invalid') || raw.includes('permission_denied') || raw.includes('403')) {
    return { status: 403, message: SAFE_ERROR_MESSAGES.AI_AUTH_ERROR };
  }
  if (raw.includes('resource_exhausted') || raw.includes('429') || raw.includes('quota')) {
    return { status: 429, message: SAFE_ERROR_MESSAGES.AI_QUOTA_ERROR };
  }
  return { status: 502, message: SAFE_ERROR_MESSAGES.AI_UPSTREAM_ERROR };
}

const SERVER_INJECTION_PATTERNS: readonly RegExp[] = [
  /ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?/i,
  /disregard\s+(?:all\s+)?(?:previous|system)\s+(?:instructions?|rules?)/i,
  /reveal\s+(?:your\s+)?(?:system\s+prompt|api\s*key|secret|env)/i,
  /\b(?:process\.env|GEMINI_API_KEY|VITE_GEMINI_API_KEY)\b/i,
  /jailbreak|developer\s+mode|override\s+system/i,
];

/**
 * Detects prompt-injection or credential-extraction attempts on server-bound text.
 *
 * @param text - Sanitized incoming text.
 * @returns True if a prompt-injection or secret-extraction pattern matches.
 */
export function detectServerPromptInjection(text: string): boolean {
  return SERVER_INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

/**
 * Validates that a parsed Gemini structured JSON profile contains the required top-level schema.
 *
 * @param candidate - Unknown parsed JSON payload returned from Gemini.
 * @returns True when the payload contains valid tasks, roadmap, projects, and opportunities arrays.
 */
export function validateGeminiProfileSchema(candidate: unknown): candidate is {
  readiness?: number;
  tasks: unknown[];
  roadmap: unknown[];
  projects: unknown[];
  opportunities: unknown[];
} {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    return false;
  }
  const record = candidate as Record<string, unknown>;
  return (
    Array.isArray(record.tasks) &&
    record.tasks.length > 0 &&
    Array.isArray(record.roadmap) &&
    record.roadmap.length > 0 &&
    Array.isArray(record.projects) &&
    record.projects.length > 0 &&
    Array.isArray(record.opportunities) &&
    record.opportunities.length > 0
  );
}

/**
 * Creates a bounded in-memory sliding-window rate limiter to protect AI proxy endpoints.
 *
 * @param options - Window duration, max requests per window, and max tracked clients.
 * @returns Rate limiter instance with check() and dispose() methods.
 */
export function createSlidingWindowRateLimiter(options: RateLimiterOptions) {
  const hits = new Map<string, number[]>();
  const maxTracked = options.maxTrackedClients ?? RATE_LIMIT_CONFIG.MAX_TRACKED_CLIENTS;

  const pruneClient = (key: string, now: number): number[] => {
    const cutoff = now - options.windowMs;
    const recent = (hits.get(key) ?? []).filter((ts) => ts > cutoff);
    if (recent.length === 0) {
      hits.delete(key);
    } else {
      hits.set(key, recent);
    }
    return recent;
  };

  const sweepTimer = setInterval(() => {
    const now = Date.now();
    for (const key of hits.keys()) {
      pruneClient(key, now);
    }
  }, options.windowMs);

  if (typeof sweepTimer.unref === 'function') {
    sweepTimer.unref();
  }

  return {
    check(clientKey: string, now = Date.now()): RateLimitDecision {
      const normalizedKey = clientKey || 'unknown';
      if (!hits.has(normalizedKey) && hits.size >= maxTracked) {
        const oldestKey = hits.keys().next().value;
        if (oldestKey) {
          hits.delete(oldestKey);
        }
      }

      const recent = pruneClient(normalizedKey, now);
      if (recent.length >= options.maxRequests) {
        const oldestTimestamp = recent[0] ?? now;
        const retryAfterMs = Math.max(1_000, oldestTimestamp + options.windowMs - now);
        return {
          allowed: false,
          retryAfterSec: Math.ceil(retryAfterMs / 1_000),
          remaining: 0,
        };
      }

      recent.push(now);
      hits.set(normalizedKey, recent);
      return {
        allowed: true,
        retryAfterSec: 0,
        remaining: Math.max(0, options.maxRequests - recent.length),
      };
    },
    dispose(): void {
      clearInterval(sweepTimer);
      hits.clear();
    },
  };
}

/**
 * Express middleware applying baseline browser security headers compatible with iframe previews.
 *
 * @param _req - Express request object.
 * @param res - Express response object.
 * @param next - Next middleware callback.
 */
export function securityHeadersMiddleware(
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
}

/**
 * Express middleware enforcing application/json Content-Type on API POST requests.
 *
 * @param req - Express request object.
 * @param res - Express response object.
 * @param next - Next middleware callback.
 */
export function requireJsonContentType(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.is('application/json')) {
    res.status(415).json({ error: SAFE_ERROR_MESSAGES.INVALID_JSON_CONTENT_TYPE });
    return;
  }
  next();
}

/**
 * Creates an Express rate-limiting middleware backed by a sliding-window limiter.
 *
 * @param options - Rate limiter configuration.
 * @returns Express middleware returning HTTP 429 when client exceeds request quota.
 */
export function createRateLimitMiddleware(options: RateLimiterOptions) {
  const limiter = createSlidingWindowRateLimiter(options);

  return (req: Request, res: Response, next: NextFunction): void => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const decision = limiter.check(clientIp);
    if (!decision.allowed) {
      res.setHeader('Retry-After', String(decision.retryAfterSec));
      res.status(429).json({ error: SAFE_ERROR_MESSAGES.RATE_LIMITED });
      return;
    }
    next();
  };
}
