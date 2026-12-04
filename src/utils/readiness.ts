/**
 * Pure calculation utilities for student career readiness scores and progress ring metrics.
 */
import { READINESS_CONFIG } from '../constants/appConfig';
import type { TaskItem } from '../types/career';

export interface ReadinessMetrics {
  totalTasks: number;
  doneTasks: number;
  readinessPct: number;
  ringOffset: number;
}

/**
 * Computes readiness percentage and SVG stroke-dashoffset from profile baseline and task progress.
 *
 * @param profileReadiness - Baseline readiness score stored on the student profile.
 * @param tasks - Current list of weekly action tasks.
 * @returns Computed task counts, clamped readiness percentage, and SVG ring offset.
 */
export function calculateReadinessMetrics(
  profileReadiness: number,
  tasks: readonly TaskItem[]
): ReadinessMetrics {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const totalTasks = safeTasks.length;
  const doneTasks = safeTasks.filter((task) => task.done).length;

  const safeBaseline = Number.isFinite(profileReadiness)
    ? profileReadiness
    : READINESS_CONFIG.MIN_PROFILE_READINESS;

  const baseReadiness = Math.max(
    READINESS_CONFIG.MIN_BASE_READINESS,
    safeBaseline - READINESS_CONFIG.BASE_OFFSET
  );

  const completionRatio = totalTasks > 0 ? doneTasks / totalTasks : 0;
  const rawPct = Math.round(
    baseReadiness + completionRatio * READINESS_CONFIG.TASK_COMPLETION_WEIGHT
  );
  const readinessPct = Math.min(
    READINESS_CONFIG.MAX_READINESS_PCT,
    Math.max(0, rawPct)
  );

  const ringOffset = Number(
    (
      READINESS_CONFIG.RING_CIRCUMFERENCE -
      (READINESS_CONFIG.RING_CIRCUMFERENCE * readinessPct) / 100
    ).toFixed(2)
  );

  return {
    totalTasks,
    doneTasks,
    readinessPct,
    ringOffset,
  };
}
