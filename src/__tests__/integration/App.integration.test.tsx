/**
 * Integration tests covering core CareerOS user journeys:
 * - Default Abhilash Reddy profile (ACE Engineering College, 14 hrs/week, PromptWars footer)
 * - Task completion boosting readiness score
 * - Navigating all 4 connected modules and pushing projects/opportunities into Block 8
 * - End-to-end custom student profile creation and dropdown persistence
 * - Cancelling in-flight AI requests on profile switch (race condition prevention)
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';

describe('CareerOS App Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ ok: true, aiConfigured: false }),
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads Abhilash Reddy as default profile with ACE Engineering College stage, skills, hours, and PromptWars footer', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Abhilash Reddy' })).toBeInTheDocument();
    expect(screen.getByText('B.Tech CSE Student — ACE Engineering College')).toBeInTheDocument();
    expect(screen.getByText('14 hrs/week')).toBeInTheDocument();
    expect(screen.getByText('C Programming')).toBeInTheDocument();
    expect(screen.getByText('Linear Algebra')).toBeInTheDocument();
    expect(screen.getByText(/Built for/i)).toHaveTextContent(
      'Built for PromptWars • CareerOS Challenge by ACE Engineering College'
    );
  });

  it('updates readiness score when toggling tasks and syncs Project Studio & Opportunity Radar into Block 8', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('2/5 Completed')).toBeInTheDocument();
    const thirdTask = screen.getByRole('checkbox', {
      name: /Publish Production GitHub README/i,
    });
    await user.click(thirdTask);
    expect(screen.getByText('3/5 Completed')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Dynamic Roadmap/i }));
    expect(screen.getByText('Your 4-Phase Career Trajectory')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Pivot \/ Alternative Track/i }));
    expect(
      screen.getByText(/Alternative Track: Data Science & Applied ML/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Project Studio/i }));
    expect(screen.getByText('AI Project Architect')).toBeInTheDocument();
    const pushButtons = screen.getAllByRole('button', {
      name: /Push MVP Build Tasks to Weekly Plan/i,
    });
    await user.click(pushButtons[0]);

    expect(screen.getByText('Your Weekly Execution Plan')).toBeInTheDocument();
    expect(screen.getByText(/Architect & Ship MVP: VectorLens AI/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Opportunity Radar/i }));
    const prepButtons = screen.getAllByRole('button', { name: /1-Click 5-Day Prep Sprint/i });
    await user.click(prepButtons[0]);

    expect(screen.getByText(/5-Day Prep Sprint: Pitch & Prototype/i)).toBeInTheDocument();
  });

  it('creates a custom student profile from the header button and activates it across all 4 modules', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /\+ Create Custom Student Profile/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Student Name/i), 'Siddharth Verma');
    await user.selectOptions(screen.getByLabelText(/Education Stage/i), 'Class 12');
    await user.type(screen.getByLabelText(/Current Skills/i), 'Python, HTML, Physics');
    await user.type(
      screen.getByLabelText(/Career Goal/i),
      'Build AI Projects and Prepare for Computer Science Engineering'
    );
    await user.click(screen.getByRole('button', { name: /Generate My CareerOS Plan/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Siddharth Verma' })).toBeInTheDocument();
    expect(screen.getByText('Class 12')).toBeInTheDocument();
    expect(screen.getByLabelText('Active Student Profile')).toHaveTextContent(
      'Siddharth Verma (Class 12)'
    );

    await user.click(screen.getByRole('tab', { name: /Dynamic Roadmap/i }));
    expect(screen.getByText(/Class 12 Foundation & Career Discovery/i)).toBeInTheDocument();
  });

  it('cancels stale in-flight AI requests when switching student profiles (race-condition safety)', async () => {
    const user = userEvent.setup();
    let abortedSignal = false;

    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        if (url === '/api/health') {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ ok: true, aiConfigured: true }),
          });
        }
        return new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            abortedSignal = true;
            reject(new DOMException('Aborted', 'AbortError'));
          });
        });
      })
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Live Gemini Connected')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Hackathon ready\?/i }));
    expect(
      screen.getByText(/CareerOS Agent is synthesizing your strategy/i)
    ).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Active Student Profile'), 'class10');

    expect(abortedSignal).toBe(true);
    expect(screen.getByRole('heading', { name: 'Diya Verma' })).toBeInTheDocument();
    expect(
      screen.queryByText(/CareerOS Agent is synthesizing your strategy/i)
    ).not.toBeInTheDocument();
  });
});
