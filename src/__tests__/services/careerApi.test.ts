/**
 * Unit tests for src/services/careerApi.ts covering success paths, HTTP errors,
 * empty responses, network failures, request timeouts, and AbortController cancellation.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CareerApiError,
  fetchHealthStatus,
  generateLiveAiProfile,
  queryCareerAgent,
} from '../../services/careerApi';

describe('careerApi service', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('fetches health status cleanly', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ ok: true, aiConfigured: true }),
      })
    );

    const status = await fetchHealthStatus();
    expect(status).toEqual({ ok: true, aiConfigured: true });
  });

  it('sends student context to /api/agent and returns trimmed reply', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ reply: '  Focus on VectorLens AI this week.  ' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const reply = await queryCareerAgent({
      prompt: 'What next?',
      studentName: 'Abhilash Reddy',
      studentStage: 'B.Tech CSE Student — ACE Engineering College',
      studentGoal: 'Win hackathons',
      skills: ['Python', 'JavaScript'],
      completedCount: 2,
      totalTasks: 5,
    });

    expect(reply).toBe('Focus on VectorLens AI this week.');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/agent',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('throws CareerApiError on HTTP 429 rate-limit and empty agent replies', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
        json: async () => ({ error: 'Too many requests.' }),
      })
    );

    await expect(
      queryCareerAgent({
        prompt: 'Help',
        studentName: 'Abhilash',
        studentStage: 'B.Tech 2nd Year',
        studentGoal: 'Internship',
        skills: ['Python'],
        completedCount: 0,
        totalTasks: 5,
      })
    ).rejects.toMatchObject({
      name: 'CareerApiError',
      status: 429,
      message: 'Too many requests.',
    });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ reply: '   ' }),
      })
    );

    await expect(
      queryCareerAgent({
        prompt: 'Help',
        studentName: 'Abhilash',
        studentStage: 'B.Tech 2nd Year',
        studentGoal: 'Internship',
        skills: ['Python'],
        completedCount: 0,
        totalTasks: 5,
      })
    ).rejects.toBeInstanceOf(CareerApiError);
  });

  it('propagates AbortError when caller aborts an in-flight request', async () => {
    const controller = new AbortController();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
        return new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        });
      })
    );

    const pending = generateLiveAiProfile(
      {
        name: 'Test',
        stage: 'B.Tech 2nd Year',
        skills: ['Python'],
        goal: 'Build AI apps',
        hours: '14 hrs/week',
      },
      controller.signal
    );

    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('converts network errors into safe CareerApiError with status 0', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(fetchHealthStatus()).rejects.toMatchObject({
      name: 'CareerApiError',
      status: 0,
    });
  });

  it('aborts hung requests with HTTP 408 CareerApiError on timeout', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
        return new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        });
      })
    );

    const promise = fetchHealthStatus();
    const expectation = expect(promise).rejects.toMatchObject({
      name: 'CareerApiError',
      status: 408,
    });

    await vi.advanceTimersByTimeAsync(5_500);
    await expectation;
  });
});
