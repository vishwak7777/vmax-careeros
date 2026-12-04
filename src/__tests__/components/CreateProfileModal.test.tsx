/**
 * Component tests for CreateProfileModal covering form validation, all 6 education stages,
 * XSS sanitization, Smart Engine instant generation, and Live AI error fallback.
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CreateProfileModal } from '../../components/CreateProfileModal';

describe('CreateProfileModal', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders nothing when closed and shows all 6 education stages when open', () => {
    const { rerender } = render(
      <CreateProfileModal
        isOpen={false}
        liveAiMode={false}
        isOnline={true}
        onClose={vi.fn()}
        onProfileCreated={vi.fn()}
      />
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(
      <CreateProfileModal
        isOpen={true}
        liveAiMode={false}
        isOnline={true}
        onClose={vi.fn()}
        onProfileCreated={vi.fn()}
      />
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    const stageSelect = screen.getByLabelText(/Education Stage/i);
    expect(stageSelect).toHaveTextContent('Class 10');
    expect(stageSelect).toHaveTextContent('Class 12');
    expect(stageSelect).toHaveTextContent('B.Tech 1st Year');
    expect(stageSelect).toHaveTextContent('B.Tech 2nd Year');
    expect(stageSelect).toHaveTextContent('B.Tech 3rd Year');
    expect(stageSelect).toHaveTextContent('B.Tech Final Year');
  });

  it('displays validation errors when required fields are empty', async () => {
    const user = userEvent.setup();
    const onProfileCreated = vi.fn();

    render(
      <CreateProfileModal
        isOpen={true}
        liveAiMode={false}
        isOnline={true}
        onClose={vi.fn()}
        onProfileCreated={onProfileCreated}
      />
    );

    await user.click(screen.getByRole('button', { name: /Generate My CareerOS Plan/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/student name/i);
    expect(onProfileCreated).not.toHaveBeenCalled();
  });

  it('sanitizes XSS payloads and immediately generates a personalized profile in Smart Mode', async () => {
    const user = userEvent.setup();
    const onProfileCreated = vi.fn();

    render(
      <CreateProfileModal
        isOpen={true}
        liveAiMode={false}
        isOnline={true}
        onClose={vi.fn()}
        onProfileCreated={onProfileCreated}
      />
    );

    await user.type(screen.getByLabelText(/Student Name/i), '<script>alert(1)</script>Kavya Nair');
    await user.selectOptions(screen.getByLabelText(/Education Stage/i), 'B.Tech 3rd Year');
    await user.type(screen.getByLabelText(/Current Skills/i), 'Python, React, <b>SQL</b>');
    await user.type(
      screen.getByLabelText(/Career Goal/i),
      'Win national AI hackathons and land a Summer Internship'
    );

    expect(screen.getByLabelText('Parsed skills preview')).toHaveTextContent('SQL');

    await user.click(screen.getByRole('button', { name: /Generate My CareerOS Plan/i }));

    expect(onProfileCreated).toHaveBeenCalledTimes(1);
    const [createdProfile, usedLiveAi] = onProfileCreated.mock.calls[0];
    expect(usedLiveAi).toBe(false);
    expect(createdProfile.name).toBe('alert(1)Kavya Nair');
    expect(createdProfile.name).not.toContain('<script>');
    expect(createdProfile.stage).toBe('B.Tech 3rd Year');
    expect(createdProfile.tasks).toHaveLength(5);
    expect(createdProfile.roadmap).toHaveLength(4);
    expect(createdProfile.projects.length).toBeGreaterThanOrEqual(2);
  });

  it('shows safe error notice on Live Gemini API failure and lets user switch to Smart Engine', async () => {
    const user = userEvent.setup();
    const onProfileCreated = vi.fn();

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({ error: 'Live Gemini AI is not configured yet.' }),
      })
    );

    render(
      <CreateProfileModal
        isOpen={true}
        liveAiMode={true}
        isOnline={true}
        onClose={vi.fn()}
        onProfileCreated={onProfileCreated}
      />
    );

    await user.type(screen.getByLabelText(/Student Name/i), 'Judge Demo');
    await user.type(screen.getByLabelText(/Current Skills/i), 'Python, TypeScript');
    await user.type(screen.getByLabelText(/Career Goal/i), 'Build AI Full-Stack Applications');
    await user.click(screen.getByRole('button', { name: /Generate My CareerOS Plan/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Live Gemini AI is not configured yet.');
    });

    await user.click(
      screen.getByRole('button', { name: /Generate Instantly with Smart Engine Instead/i })
    );

    expect(onProfileCreated).toHaveBeenCalledTimes(1);
    expect(onProfileCreated.mock.calls[0][1]).toBe(false);
  });

  it('closes on Escape key when not generating', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <CreateProfileModal
        isOpen={true}
        liveAiMode={false}
        isOnline={true}
        onClose={onClose}
        onProfileCreated={vi.fn()}
      />
    );

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
