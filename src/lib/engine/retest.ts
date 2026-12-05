// Periodic re-test: recalibrates the tested ladders against fresh max tests.

import { refreshTemplates } from './generate';
import { placeFromTest } from './placement';
import { RETEST_EVERY_WEEKS } from './rules';
import type { IsoDate, Programme, TestResult } from './types';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 24 * 60 * 60 * 1000;

function toUtcMs(date: IsoDate): number {
  if (!ISO_DATE.test(date)) throw new Error(`Invalid ISO date: ${date}`);
  const ms = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(ms)) throw new Error(`Invalid ISO date: ${date}`);
  return ms;
}

/** Whole days from `from` to `to` (negative if `to` is earlier). */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / DAY_MS);
}

export function isRetestDue(programme: Programme, today: IsoDate): boolean {
  return daysBetween(programme.lastAssessedAt, today) >= RETEST_EVERY_WEEKS * 7;
}

/**
 * Re-places every tested ladder (same rules as the bilan, same conservative mode).
 * Untested exercises keep their progress. Dumbbell exercises are never re-tested.
 */
export function applyRetest(programme: Programme, tests: readonly TestResult[], date: IsoDate): Programme {
  toUtcMs(date);
  const states = { ...programme.states };
  for (const test of tests) {
    if (!states[test.progressionId]) throw new Error(`Exercise ${test.progressionId} is not part of this programme`);
    states[test.progressionId] = placeFromTest(test, {
      goal: programme.goal,
      equipment: programme.equipment,
      conservative: programme.conservative,
    });
  }
  return refreshTemplates({ ...programme, states, lastAssessedAt: date });
}
