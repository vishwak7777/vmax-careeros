/**
 * Component test verifying ErrorBoundary catches unhandled crashes cleanly
 * without leaking stack traces or internal secrets.
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '../src/components/ErrorBoundary';

function ExplodingChild({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('SECRET_INTERNAL_STACK_TRACE_GEMINI_KEY_LEAK');
  }
  return <div>Safe Workspace Loaded</div>;
}

describe('ErrorBoundary', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('catches runtime render errors without displaying raw stack details and allows recovery', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();

    let shouldThrow = true;
    const { rerender } = render(
      <ErrorBoundary>
        <ExplodingChild shouldThrow={shouldThrow} />
      </ErrorBoundary>
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('CareerOS Recovery Mode');
    expect(alert).not.toHaveTextContent('SECRET_INTERNAL_STACK_TRACE');

    shouldThrow = false;
    rerender(
      <ErrorBoundary>
        <ExplodingChild shouldThrow={shouldThrow} />
      </ErrorBoundary>
    );

    await user.click(screen.getByRole('button', { name: /Restore CareerOS Workspace/i }));
    expect(screen.getByText('Safe Workspace Loaded')).toBeInTheDocument();
  });
});
