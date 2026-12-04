/**
 * Unit and security tests for src/utils/security.ts.
 */
import { describe, expect, it } from 'vitest';
import { INPUT_LIMITS } from '../../constants/appConfig';
import {
  isValidEducationStage,
  parseSkillsInput,
  sanitizePlainText,
  validateCustomProfileForm,
} from '../../utils/security';

describe('sanitizePlainText', () => {
  it('returns empty string for null, undefined, and non-string inputs', () => {
    expect(sanitizePlainText(null, 100)).toBe('');
    expect(sanitizePlainText(undefined, 100)).toBe('');
    expect(sanitizePlainText(12345, 100)).toBe('');
    expect(sanitizePlainText({ a: 1 }, 100)).toBe('');
  });

  it('strips HTML/XSS tags, control characters, and dangerous URI schemes', () => {
    const xssPayload = '<img src=x onerror=alert(1)>Hello <script>alert(2)</script>javascript:void(0)\u0000';
    expect(sanitizePlainText(xssPayload, 200)).toBe('Hello alert(2)void(0)');
  });

  it('truncates huge inputs strictly to maxLength', () => {
    const huge = 'A'.repeat(5000);
    expect(sanitizePlainText(huge, 50)).toHaveLength(50);
  });

  it('preserves newlines only when preserveNewlines is enabled', () => {
    const multiline = 'Line 1\r\nLine 2\n  Line 3';
    expect(sanitizePlainText(multiline, 200, false)).toBe('Line 1 Line 2 Line 3');
    expect(sanitizePlainText(multiline, 200, true)).toBe('Line 1\nLine 2\n Line 3');
  });
});

describe('parseSkillsInput', () => {
  it('parses comma, semicolon, and newline separated skills with case-insensitive deduplication', () => {
    const result = parseSkillsInput('Python, python; React\nGit & GitHub, , React');
    expect(result).toEqual(['Python', 'React', 'Git & GitHub']);
  });

  it('strips XSS payloads from skills and caps length at MAX_SKILLS_COUNT', () => {
    const many = Array.from({ length: 25 }, (_, i) => `<b>Skill${i + 1}</b>`).join(', ');
    const result = parseSkillsInput(many);
    expect(result).toHaveLength(INPUT_LIMITS.MAX_SKILLS_COUNT);
    expect(result[0]).toBe('Skill1');
  });

  it('returns empty array for blank input', () => {
    expect(parseSkillsInput('   , ; \n ')).toEqual([]);
  });
});

describe('isValidEducationStage', () => {
  it('accepts all supported stages and rejects unknown values', () => {
    expect(isValidEducationStage('Class 10')).toBe(true);
    expect(isValidEducationStage('Class 12')).toBe(true);
    expect(isValidEducationStage('B.Tech 1st Year')).toBe(true);
    expect(isValidEducationStage('B.Tech 2nd Year')).toBe(true);
    expect(isValidEducationStage('B.Tech 3rd Year')).toBe(true);
    expect(isValidEducationStage('B.Tech Final Year')).toBe(true);
    expect(isValidEducationStage('PhD')).toBe(false);
    expect(isValidEducationStage(null)).toBe(false);
  });
});

describe('validateCustomProfileForm', () => {
  it('returns null for valid form values', () => {
    expect(
      validateCustomProfileForm({
        name: 'Ananya Rao',
        stage: 'B.Tech 3rd Year',
        skills: ['Python', 'React'],
        goal: 'Land an AI engineering internship',
      })
    ).toBeNull();
  });

  it('rejects missing name, invalid stage, empty skills, or short goal', () => {
    expect(
      validateCustomProfileForm({
        name: '<script></script>',
        stage: 'B.Tech 2nd Year',
        skills: ['Python'],
        goal: 'Build AI apps',
      })
    ).toMatch(/student name/i);

    expect(
      validateCustomProfileForm({
        name: 'Kiran',
        stage: 'Unknown Stage',
        skills: ['Python'],
        goal: 'Build AI apps',
      })
    ).toMatch(/education stage/i);

    expect(
      validateCustomProfileForm({
        name: 'Kiran',
        stage: 'Class 12',
        skills: [],
        goal: 'Prepare for CS degree',
      })
    ).toMatch(/current skill/i);

    expect(
      validateCustomProfileForm({
        name: 'Kiran',
        stage: 'Class 12',
        skills: ['Math'],
        goal: 'Hi',
      })
    ).toMatch(/career goal/i);
  });
});
