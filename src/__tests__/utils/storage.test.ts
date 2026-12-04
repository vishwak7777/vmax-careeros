/**
 * Unit and security tests for schema-validated localStorage persistence.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '../../constants/appConfig';
import { generateSmartStudentProfile } from '../../utils/profileGenerator';
import {
  loadStoredCustomProfiles,
  normalizeStoredProfile,
  saveStoredCustomProfiles,
} from '../../utils/storage';

describe('storage utilities', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('saves and reloads valid custom profiles cleanly', () => {
    const profile = generateSmartStudentProfile({
      name: 'Priya Menon',
      stage: 'B.Tech 3rd Year',
      skills: ['Python', 'SQL'],
      goal: 'Land a Data Science Internship',
      hours: '16 hrs/week',
    });

    expect(saveStoredCustomProfiles({ custom_1001: profile })).toBe(true);

    const loaded = loadStoredCustomProfiles();
    expect(Object.keys(loaded)).toEqual(['custom_1001']);
    expect(loaded.custom_1001.name).toBe('Priya Menon');
    expect(loaded.custom_1001.skills).toEqual(['Python', 'SQL']);
  });

  it('ignores malformed JSON, arrays, invalid keys, and prototype-polluting keys', () => {
    window.localStorage.setItem(STORAGE_KEYS.CUSTOM_PROFILES, '{bad json');
    expect(loadStoredCustomProfiles()).toEqual({});

    window.localStorage.setItem(STORAGE_KEYS.CUSTOM_PROFILES, '["array"]');
    expect(loadStoredCustomProfiles()).toEqual({});

    const maliciousPayload = JSON.stringify({
      __proto__: { polluted: true },
      constructor: { name: 'Bad' },
      not_a_custom_key: { name: 'Ignored', stage: 'Class 10', goal: 'Goal', skills: ['JS'] },
      custom_42: {
        name: '<img src=x onerror=alert(1)>Safe Student',
        stage: 'B.Tech 2nd Year',
        goal: '<script>evil()</script>Build AI apps',
        skills: ['<b>Python</b>'],
        readiness: 999,
        tasks: [{ id: 1, tag: 'INVALID_TAG', title: '<i>Task</i>', time: '2 hrs', done: true }],
      },
    });

    window.localStorage.setItem(STORAGE_KEYS.CUSTOM_PROFILES, maliciousPayload);
    const loaded = loadStoredCustomProfiles();

    expect(Object.keys(loaded)).toEqual(['custom_42']);
    expect(loaded.custom_42.name).toBe('Safe Student');
    expect(loaded.custom_42.goal).toBe('evil()Build AI apps');
    expect(loaded.custom_42.skills).toEqual(['Python']);
    expect(loaded.custom_42.readiness).toBe(85);
    expect(loaded.custom_42.tasks[0].tag).toBe('BUILD');
  });

  it('rejects incomplete stored profile objects', () => {
    expect(normalizeStoredProfile(null)).toBeNull();
    expect(normalizeStoredProfile({ name: 'Only Name' })).toBeNull();
    expect(
      normalizeStoredProfile({ name: 'No Skills', stage: 'Class 10', goal: 'Goal', skills: [] })
    ).toBeNull();
  });

  it('returns false gracefully when localStorage.setItem throws quota errors', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    const profile = generateSmartStudentProfile({
      name: 'Quota Test',
      stage: 'Class 12',
      skills: ['Math'],
      goal: 'Explore CSE',
      hours: '8 hrs/week',
    });

    expect(saveStoredCustomProfiles({ custom_999: profile })).toBe(false);
    setItemSpy.mockRestore();
  });
});
