// Placement: turns a max test into a starting point on a ladder.

import {
  firstAvailableStep,
  getLoadedExercise,
  getProgression,
  getStep,
  isStepAvailable,
  isWaiting,
  nextAvailableStep,
  previousAvailableStep,
  stepIndexOf,
  waitingIndex,
} from './catalogQueries';
import {
  rangeFor,
  START_LOAD_SHARE,
  STEP_UP_MAX_MULTIPLIER,
  WORKING_SHARE_OF_MAX,
} from './rules';
import type { Equipment, ExerciseState, Goal, TestResult } from './types';

interface PlacementContext {
  goal: Goal;
  equipment: readonly Equipment[];
  /** Screening returned `caution`: start one rung lower, at the bottom of the range. */
  conservative: boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Bottom of the working range for the rung at `index`. */
function rangeBottom(progressionId: string, index: number, goal: Goal): number {
  const progression = getProgression(progressionId);
  return rangeFor(goal, progression.family, getStep(progression, index).metric)[0];
}

function ladderState(progressionId: string, stepIndex: number, target: number): ExerciseState {
  return { exerciseId: progressionId, kind: 'ladder', stepIndex, target, misses: 0 };
}

/**
 * Rules, in order:
 * 1. max below the range bottom → one rung down (sets in range must be doable).
 *    No rung below → the ladder waits if it can (D-66), else stay, target = the max itself (at least 1).
 * 2. max ≥ STEP_UP_MAX_MULTIPLIER × range top → one rung up, at the range bottom.
 * 3. otherwise → stay, target = WORKING_SHARE_OF_MAX × max, clamped to the range.
 * Then, in conservative mode, one more rung down, at the range bottom.
 */
export function placeFromTest(test: TestResult, ctx: PlacementContext): ExerciseState {
  const progression = getProgression(test.progressionId);
  let index = stepIndexOf(progression, test.stepId);
  const step = getStep(progression, index);
  if (!isStepAvailable(step, ctx.equipment)) {
    throw new Error(`Step ${step.id} requires equipment the user does not own`);
  }

  const [min, max] = rangeFor(ctx.goal, progression.family, step.metric);
  let target: number;

  if (test.max < min) {
    const lower = previousAvailableStep(progression, index, ctx.equipment) ?? waitingIndex(progression, index);
    if (lower === null) {
      target = Math.max(1, Math.round(test.max));
    } else {
      index = lower;
      target = rangeBottom(progression.id, index, ctx.goal);
    }
  } else if (test.max >= STEP_UP_MAX_MULTIPLIER * max) {
    const higher = nextAvailableStep(progression, index, ctx.equipment);
    if (higher === null) {
      target = max;
    } else {
      index = higher;
      target = rangeBottom(progression.id, index, ctx.goal);
    }
  } else {
    target = clamp(Math.round(test.max * WORKING_SHARE_OF_MAX), min, max);
  }

  if (ctx.conservative) {
    const lower = previousAvailableStep(progression, index, ctx.equipment) ?? waitingIndex(progression, index);
    if (lower !== null) index = lower;
    target = Math.min(target, rangeBottom(progression.id, index, ctx.goal));
  }

  return ladderState(progression.id, index, target);
}

/**
 * No max test (D-55): the rung the user masters, at the bottom of its range; one rung lower in
 * conservative mode. The `max` of the test is ignored.
 */
export function placeOnRung(test: TestResult, ctx: PlacementContext): ExerciseState {
  const index = stepIndexOf(getProgression(test.progressionId), test.stepId);
  return placeFromTest({ ...test, max: rangeBottom(test.progressionId, index, ctx.goal) }, ctx);
}

/** Untested ladder: first doable rung, bottom of the range; a ladder too hard to start with waits (D-66). */
export function defaultLadderState(progressionId: string, goal: Goal, equipment: readonly Equipment[]): ExerciseState {
  const progression = getProgression(progressionId);
  const first = firstAvailableStep(progression, equipment);
  const index = waitingIndex(progression, first) ?? first;
  return ladderState(progressionId, index, rangeBottom(progressionId, index, goal));
}

/**
 * Equipment was removed and the current rung needs it (D-29): one doable rung down, at the
 * range bottom (the cautious side); nothing doable below → the first doable rung above.
 * A ladder that is no longer offered at all keeps its state untouched, for the day the
 * equipment comes back. A rung still doable is left as it is.
 */
export function fitLadderToEquipment(state: ExerciseState, goal: Goal, equipment: readonly Equipment[]): ExerciseState {
  const progression = getProgression(state.exerciseId);
  if (isWaiting(state)) return state;
  if (isStepAvailable(getStep(progression, state.stepIndex), equipment)) return state;
  const above = nextAvailableStep(progression, state.stepIndex, equipment);
  const index =
    previousAvailableStep(progression, state.stepIndex, equipment) ?? (above === null ? null : (waitingIndex(progression, above) ?? above));
  if (index === null) return state;
  return ladderState(progression.id, index, rangeBottom(progression.id, index, goal));
}

/** Starting load: a share of the heaviest dumbbell owned, rounded down to the kilo (D-19). */
export function startingLoadKg(maxDumbbellKg: number): number {
  const raw = Math.floor(maxDumbbellKg * START_LOAD_SHARE);
  return clamp(raw, Math.min(1, maxDumbbellKg), maxDumbbellKg);
}

export function defaultLoadedState(exerciseId: string, goal: Goal, maxDumbbellKg: number): ExerciseState {
  return {
    exerciseId,
    kind: 'loaded',
    stepIndex: 0,
    target: rangeFor(goal, getLoadedExercise(exerciseId).family, 'reps')[0],
    loadKg: startingLoadKg(maxDumbbellKg),
    misses: 0,
  };
}
