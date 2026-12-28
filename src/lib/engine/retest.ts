// Periodic re-test: recalibrates the tested ladders against fresh max tests (D-44, D-45).

import { getProgression, getStep, isLadder, isWaiting } from './catalogQueries';
import { refreshTemplates, testOptions } from './generate';
import { placeFromTest } from './placement';
import {
  COOLDOWN_SECONDS,
  rangeFor,
  RETEST_EVERY_WEEKS,
  RETEST_MAX_OVER_TARGET,
  RETEST_REST_SECONDS,
  SECONDS_PER_REP,
  SETUP_SECONDS,
  WARMUP_SECONDS,
} from './rules';
import type { Assessment, ExerciseState, Family, IsoDate, Metric, Programme, RetestRecord, TestResult } from './types';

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

/** One max test to do: the current rung of a trained ladder. */
export interface RetestTest {
  progressionId: string;
  ladderName: string;
  stepId: string;
  name: string;
  cue: string;
  metric: Metric;
  perSide: boolean;
  /** Current target per set. */
  target: number;
}

const MAIN_FAMILIES: readonly Family[] = ['push', 'pull', 'legs', 'core'];

/**
 * What to test (D-45), read from the sessions really done (composed ones included): the figures
 * trained, first while fresh, then one ladder per family. The bilan's ladder if it is still
 * trained, otherwise the family's first one in the templates. A family trained with dumbbells
 * only has no test. Nothing to test under 18 (D-55): no max.
 */
export function retestTests(programme: Programme): RetestTest[] {
  if (programme.ageBracket === 'minor') return [];
  const trained = [...new Set(programme.templates.flatMap((t) => t.exercises))].filter(isLadder);
  const familyOf = (id: string) => getProgression(id).family;
  const bilan = testOptions(programme.goal, programme.equipment, programme.secondaryGoal)
    .filter((o) => !o.noMax)
    .map((o) => o.progressionId);
  const main = MAIN_FAMILIES.flatMap((family) => {
    const candidates = trained.filter((id) => familyOf(id) === family);
    const id = candidates.find((c) => bilan.includes(c)) ?? candidates[0];
    return id === undefined ? [] : [id];
  });
  return [...trained.filter((id) => familyOf(id) === 'skill'), ...main].map((id) => {
    const progression = getProgression(id);
    const state = programme.states[id];
    if (!state) throw new Error(`Missing state for ${id}`);
    const step = getStep(progression, state.stepIndex);
    return {
      progressionId: id,
      ladderName: progression.name,
      stepId: step.id,
      name: step.name,
      cue: step.cue,
      metric: step.metric,
      perSide: step.perSide ?? false,
      target: state.target,
    };
  });
}

/** Estimated minutes of a whole re-test, warm-up, rests and cool-down included. 0 = nothing to test. */
export function retestMinutes(tests: readonly RetestTest[]): number {
  if (tests.length === 0) return 0;
  const work = tests.reduce((sum, t) => {
    const once = t.target * RETEST_MAX_OVER_TARGET * (t.metric === 'reps' ? SECONDS_PER_REP : 1);
    return sum + SETUP_SECONDS + (t.perSide ? 2 * once : once);
  }, 0);
  return Math.round((WARMUP_SECONDS + work + (tests.length - 1) * RETEST_REST_SECONDS + COOLDOWN_SECONDS) / 60);
}

/**
 * New level after a max on the CURRENT rung (D-44). Unlike the bilan, the starting point is known:
 * - max ≥ target: the target never goes down; a max high enough for the bilan to go one rung up
 *   does so here too, except in conservative mode (top of the range instead);
 * - max < target: a real drop, placed like at the bilan. The conservative penalty is left out:
 *   it was applied once at the bilan, and would cost one rung at every re-test.
 */
function recalibrate(state: ExerciseState, test: TestResult, programme: Programme): ExerciseState {
  const placed = placeFromTest(test, { goal: programme.goal, equipment: programme.equipment, conservative: false });
  // A test never sends a ladder back to waiting (D-66): the missed sessions will, if it is too hard.
  if (isWaiting(placed)) return { ...state, target: Math.max(1, Math.min(state.target, Math.round(test.max))), misses: 0 };
  if (test.max < state.target) return placed;
  if (placed.stepIndex > state.stepIndex) {
    if (!programme.conservative) return placed;
    const progression = getProgression(state.exerciseId);
    const top = rangeFor(programme.goal, progression.family, getStep(progression, state.stepIndex).metric)[1];
    return { ...state, target: Math.max(state.target, top), misses: 0 };
  }
  // Target below the range and met, but still a max under the range: no rung lost on a good test.
  if (placed.stepIndex < state.stepIndex) return { ...state, misses: 0 };
  return { ...state, target: Math.max(state.target, placed.target), misses: 0 };
}

/**
 * Recalibrates every tested ladder. Tests are done on the current rung (see retestTests).
 * Untested exercises keep their progress. Dumbbell exercises are never re-tested.
 */
export function applyRetest(programme: Programme, tests: readonly TestResult[], date: IsoDate): Programme {
  toUtcMs(date);
  const states = { ...programme.states };
  for (const test of tests) {
    const state = states[test.progressionId];
    if (!state) throw new Error(`Exercise ${test.progressionId} is not part of this programme`);
    if (getStep(getProgression(test.progressionId), state.stepIndex).id !== test.stepId) {
      throw new Error(`${test.stepId} is not the current rung of ${test.progressionId}`);
    }
    if (!Number.isFinite(test.max) || test.max < 0) throw new Error('A max must be finite and non-negative');
    states[test.progressionId] = recalibrate(state, test, programme);
  }
  return refreshTemplates({ ...programme, states, lastAssessedAt: date });
}

/** Name of a rung, for a level kept in a re-test record. */
export function getStepName(progressionId: string, stepId: string): string {
  return getProgression(progressionId).steps.find((s) => s.id === stepId)?.name ?? stepId;
}

/** One past max test, from the bilan or from a re-test. */
export interface MaxTest {
  date: IsoDate;
  stepId: string;
  name: string;
  metric: Metric;
  max: number;
}

/** Max tests of one ladder, oldest first: the current bilan's (none under 18, D-55), then the re-tests'. */
export function maxTests(assessment: Assessment | null, retests: readonly RetestRecord[], progressionId: string): MaxTest[] {
  const atBilan = (assessment && assessment.ageBracket !== 'minor' ? assessment.tests : []).flatMap((t): MaxTest[] => {
    if (t.progressionId !== progressionId || t.noMax) return [];
    const step = getProgression(progressionId).steps.find((s) => s.id === t.stepId);
    return step ? [{ date: assessment!.date, stepId: step.id, name: step.name, metric: step.metric, max: t.max }] : [];
  });
  const atRetests = retests.flatMap((r) =>
    r.results
      .filter((x) => x.progressionId === progressionId)
      .map(({ stepId, name, metric, max }): MaxTest => ({ date: r.date, stepId, name, metric, max })),
  );
  return [...atBilan, ...atRetests].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}
