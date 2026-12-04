/**
 * Unit tests for sessionStorage AI response caching and deduplication in careerApi.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { queryCareerAgent } from '../src/services/careerApi';
import {
  buildCacheKey,
  clearAiCache,
  getCachedValue,
  setCachedValue,
} from '../src/utils/cache';

describe('AI response cache & deduplication', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    clearAiCache();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('builds deterministic cache keys and respects TTL expiration', () => {
    const keyA = buildCacheKey('agent', ['Abhilash', 'What next?']);
    const keyB = buildCacheKey('agent', ['  abhilash ', 'what   next?']);
    expect(keyA).toBe(keyB);

    setCachedValue(keyA, 'Cached response', 5_000, 1_000);
    expect(getCachedValue<string>(keyA, 4_000)).toBe('Cached response');
    expect(getCachedValue<string>(keyA, 7_000)).toBeNull();
  });

  it('serves identical Live AI queries from cache without issuing duplicate fetch calls', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ reply: 'Ship VectorLens AI before PromptWars finals.' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const payload = {
      prompt: 'What project should I ship this week?',
      studentName: 'Abhilash Reddy',
      studentStage: 'B.Tech CSE Student — ACE Engineering College',
      studentGoal: 'Win Hackathons',
      skills: ['Python', 'JavaScript'],
      completedCount: 2,
      totalTasks: 5,
    };

    const first = await queryCareerAgent(payload);
    const second = await queryCareerAgent(payload);

    expect(first).toBe('Ship VectorLens AI before PromptWars finals.');
    expect(second).toBe(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
