/**
 * Component & integration tests for the 1-click "Class 10 -> First Job Live Demo"
 * guided evaluator journey across Blocks 1, 2, 4, and 8.
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';

describe('Class 10 -> First Job Live Demo Journey', () => {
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

  it('walks evaluators step-by-step from Class 10 (Block 1) through B.Tech (Block 2 & 4) to First Job (Block 8)', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole('button', { name: /Launch Class 10 to First Job Live Demo/i })
    );

    expect(
      screen.getByRole('region', { name: /Class 10 to First Job Live Demo Guide/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Live Demo • Step 1 of 4/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Diya Verma' })).toBeInTheDocument();
    expect(screen.getByText(/Career Path Explorer for Diya/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Next demo stage/i }));
    expect(screen.getByText(/Live Demo • Step 2 of 4/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Abhilash Reddy' })).toBeInTheDocument();
    expect(screen.getByText('Your 4-Phase Career Trajectory')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Next demo stage/i }));
    expect(screen.getByText(/Live Demo • Step 3 of 4/i)).toBeInTheDocument();
    expect(screen.getByText('AI Project Architect')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Next demo stage/i }));
    expect(screen.getByText(/Live Demo • Step 4 of 4/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Rohan Nair' })).toBeInTheDocument();
    expect(screen.getByText('Your Weekly Execution Plan')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Exit live demo/i }));
    expect(
      screen.queryByRole('region', { name: /Class 10 to First Job Live Demo Guide/i })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Abhilash Reddy' })).toBeInTheDocument();
  });
});
