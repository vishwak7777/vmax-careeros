/**
 * Input sanitization, validation, and safe text utilities for CareerOS.
 * Treats all user inputs and AI outputs as untrusted plain text.
 */
import { EDUCATION_STAGES, INPUT_LIMITS } from '../constants/appConfig';
import type { EducationStage } from '../types/career';

const CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const HTML_TAG_REGEX = /<[^>]*>/g;
const DANGEROUS_URI_REGEX = /\b(?:javascript|vbscript|data):/gi;

/**
 * Sanitizes untrusted plain text by stripping control characters, HTML tags,
 * dangerous URI schemes, and enforcing a strict maximum length.
 *
 * @param value - Raw untrusted string value (nullable/unknown safe).
 * @param maxLength - Maximum permitted character length.
 * @param preserveNewlines - Whether to retain newline characters (e.g., for README text).
 * @returns Normalized, sanitized plain text string.
 */
export function sanitizePlainText(
  value: unknown,
  maxLength: number,
  preserveNewlines = false
): string {
  if (typeof value !== 'string') {
    return '';
  }

  let cleaned = value
    .replace(CONTROL_CHARS_REGEX, '')
    .replace(HTML_TAG_REGEX, '')
    .replace(DANGEROUS_URI_REGEX, '');

  if (preserveNewlines) {
    cleaned = cleaned.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim();
  } else {
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
  }

  return cleaned.slice(0, Math.max(0, maxLength));
}

/**
 * Parses and sanitizes a delimited skills string into a deduplicated array of skills.
 *
 * @param raw - Comma, semicolon, or newline separated skills string.
 * @returns Deduplicated array of sanitized skill labels capped at MAX_SKILLS_COUNT.
 */
export function parseSkillsInput(raw: string): string[] {
  if (typeof raw !== 'string' || !raw.trim()) {
    return [];
  }

  const seen = new Set<string>();
  const skills: string[] = [];

  for (const part of raw.split(/[,;\n]+/)) {
    const cleaned = sanitizePlainText(part, INPUT_LIMITS.MAX_SKILL_LENGTH);
    if (!cleaned) {
      continue;
    }

    const normalizedKey = cleaned.toLowerCase();
    if (!seen.has(normalizedKey)) {
      seen.add(normalizedKey);
      skills.push(cleaned);
    }

    if (skills.length >= INPUT_LIMITS.MAX_SKILLS_COUNT) {
      break;
    }
  }

  return skills;
}

/**
 * Type guard verifying whether a string matches an allowed EducationStage value.
 *
 * @param value - Candidate stage string.
 * @returns True if value is a supported EducationStage.
 */
export function isValidEducationStage(value: unknown): value is EducationStage {
  return (
    typeof value === 'string' &&
    (EDUCATION_STAGES as readonly string[]).includes(value)
  );
}

/**
 * Validates custom student profile form fields before submission.
 *
 * @param fields - Raw form values from the custom profile modal.
 * @returns Validation error message string, or null when all fields are valid.
 */
export function validateCustomProfileForm(fields: {
  name: string;
  stage: string;
  skills: string[];
  goal: string;
}): string | null {
  const safeName = sanitizePlainText(fields.name, INPUT_LIMITS.MAX_NAME_LENGTH);
  if (safeName.length < 2) {
    return 'Please enter a valid student name (at least 2 characters).';
  }

  if (!isValidEducationStage(fields.stage)) {
    return 'Please select a supported education stage.';
  }

  if (fields.skills.length === 0) {
    return 'Please enter at least one current skill (separated by commas).';
  }

  const safeGoal = sanitizePlainText(fields.goal, INPUT_LIMITS.MAX_GOAL_LENGTH);
  if (safeGoal.length < 5) {
    return 'Please enter a clear career goal (at least 5 characters).';
  }

  return null;
}

const PROMPT_INJECTION_PATTERNS: readonly RegExp[] = [
  /ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions?/i,
  /disregard\s+(?:all\s+)?(?:previous|system)\s+(?:instructions?|rules?)/i,
  /reveal\s+(?:your\s+)?(?:system\s+prompt|api\s*key|secret|env)/i,
  /\b(?:process\.env|GEMINI_API_KEY|VITE_GEMINI_API_KEY)\b/i,
  /jailbreak|developer\s+mode|override\s+system/i,
];

/**
 * Checks whether an untrusted prompt contains common prompt-injection or secret-extraction attempts.
 *
 * @param input - Raw or sanitized user prompt text.
 * @returns True if an injection pattern is detected.
 */
export function detectPromptInjection(input: string): boolean {
  if (typeof input !== 'string' || !input.trim()) {
    return false;
  }
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(input));
}

/**
 * Sanitizes a Co-Pilot chat prompt and flags prompt-injection / data-leakage attempts.
 *
 * @param rawPrompt - Raw text entered by the user.
 * @returns Sanitized text and a boolean indicating whether the prompt was blocked as unsafe.
 */
export function filterAgentPrompt(rawPrompt: string): {
  sanitized: string;
  blocked: boolean;
} {
  const sanitized = sanitizePlainText(rawPrompt, INPUT_LIMITS.MAX_PROMPT_LENGTH);
  if (!sanitized) {
    return { sanitized: '', blocked: false };
  }
  return {
    sanitized,
    blocked: detectPromptInjection(sanitized),
  };
}
