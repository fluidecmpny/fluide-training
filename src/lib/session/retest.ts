// Re-test flow (D-45): one max set per test, a rest in between, any test can be skipped.
// Pure functions (time is passed in), like flow.ts.

import { applyRetest, exerciseName, RETEST_REST_SECONDS, retestTests } from '../engine';
import { getProgression, getStep } from '../engine/catalogQueries';
import type { Programme, RetestLevel, RetestRecord } from '../engine/types';
import type { ActiveRetest } from './types';

export function startRetest(programme: Programme, date: string): ActiveRetest {
  const tests = retestTests(programme).map(({ progressionId, stepId }) => ({ progressionId, stepId }));
  if (tests.length === 0) throw new Error('Nothing to test in this programme');
  return { date, tests, results: [], restEndsAt: null };
}

export function isRetestFinished(retest: ActiveRetest): boolean {
  return retest.results.length >= retest.tests.length;
}

/** Records the current max, or `null` for a skipped test. A skipped test needs no rest after it. */
export function logMax(retest: ActiveRetest, max: number | null, nowMs: number): ActiveRetest {
  if (isRetestFinished(retest)) throw new Error('Re-test already finished');
  if (max !== null && (!Number.isFinite(max) || max < 0)) throw new Error('A max must be finite and non-negative');
  const results = [...retest.results, max];
  const rests = max !== null && results.length < retest.tests.length;
  return { ...retest, results, restEndsAt: rests ? nowMs + RETEST_REST_SECONDS * 1000 : null };
}

/** Stops here: the tests left are skipped. */
export function skipRemaining(retest: ActiveRetest): ActiveRetest {
  const left = retest.tests.slice(retest.results.length).map(() => null);
  return { ...retest, results: [...retest.results, ...left], restEndsAt: null };
}

function levelOf(programme: Programme, progressionId: string): RetestLevel {
  const state = programme.states[progressionId]!;
  return { stepId: getStep(getProgression(progressionId), state.stepIndex).id, target: state.target };
}

/**
 * Feeds the maxes to the engine and builds the record, with the level before and after.
 * Every test skipped: the programme is returned as it was and the six weeks keep running.
 */
export function finishRetest(programme: Programme, retest: ActiveRetest): { programme: Programme; record: RetestRecord } {
  const done = retest.tests.flatMap((test, i) => {
    const max = retest.results[i] ?? null;
    return max === null ? [] : [{ ...test, max }];
  });
  if (done.length === 0) return { programme, record: { date: retest.date, results: [] } };
  const updated = applyRetest(programme, done, retest.date);
  const results = done.map(({ progressionId, stepId, max }) => ({
    progressionId,
    stepId,
    name: exerciseName(programme, progressionId),
    metric: getStep(getProgression(progressionId), programme.states[progressionId]!.stepIndex).metric,
    max,
    before: levelOf(programme, progressionId),
    after: levelOf(updated, progressionId),
  }));
  return { programme: updated, record: { date: retest.date, results } };
}
