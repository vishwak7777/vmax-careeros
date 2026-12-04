/**
 * Unit tests for readiness percentage and SVG ring calculation utilities.
 */
import { describe, expect, it } from 'vitest';
import { READINESS_CONFIG } from '../../constants/appConfig';
import type { TaskItem } from '../../types/career';
import { calculateReadinessMetrics } from '../../utils/readiness';

const SAMPLE_TASKS: TaskItem[] = [
  { id: 1, tag: 'LEARN', title: 'Task 1', time: '1 hr', done: true },
  { id: 2, tag: 'BUILD', title: 'Task 2', time: '2 hrs', done: false },
  { id: 3, tag: 'APPLY', title: 'Task 3', time: '1 hr', done: false },
  { id: 4, tag: 'BUILD', title: 'Task 4', time: '2 hrs', done: true },
];

describe('calculateReadinessMetrics', () => {
  it('calculates task counts, readiness percentage, and SVG ring offset accurately', () => {
    const metrics = calculateReadinessMetrics(48, SAMPLE_TASKS);
    expect(metrics.totalTasks).toBe(4);
    expect(metrics.doneTasks).toBe(2);
    expect(metrics.readinessPct).toBe(50);
    expect(metrics.ringOffset).toBe(
      Number((READINESS_CONFIG.RING_CIRCUMFERENCE * 0.5).toFixed(2))
    );
  });

  it('handles empty task arrays safely without NaN', () => {
    const metrics = calculateReadinessMetrics(40, []);
    expect(metrics.totalTasks).toBe(0);
    expect(metrics.doneTasks).toBe(0);
    expect(metrics.readinessPct).toBe(28);
  });

  it('clamps extreme and non-finite baseline values safely', () => {
    const maxed = calculateReadinessMetrics(200, [{ ...SAMPLE_TASKS[0], done: true }]);
    expect(maxed.readinessPct).toBe(READINESS_CONFIG.MAX_READINESS_PCT);

    const nanMetrics = calculateReadinessMetrics(Number.NaN, []);
    expect(nanMetrics.readinessPct).toBe(READINESS_CONFIG.MIN_BASE_READINESS);
  });
});
