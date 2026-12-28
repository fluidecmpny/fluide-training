// Double progression: what happens to an exercise after a session.

import { PROGRESSIONS } from '../catalog/catalog';
import { getProgression, getStep, getLoadedExercise, isWaiting, nextAvailableStep, previousAvailableStep, waitingIndex } from './catalogQueries';
import { refreshTemplates } from './generate';
import {
  DELOAD_INCREMENTS,
  GOAL_PARAMS,
  loadIncrementKg,
  MISSES_BEFORE_DELOAD,
  rangeFor,
  type Range,
  targetIncrement,
} from './rules';
import type { ExerciseState, Metric, Programme, ProgressEvent } from './types';

export interface ProgressOutcome {
  programme: Programme;
  event: ProgressEvent;
}

interface Verdict {
  /** Every prescribed set done, all at or above the range top. */
  hitTop: boolean;
  /** Every prescribed set done, all at or above the target. */
  hitTarget: boolean;
}

function judge(values: readonly number[], sets: number, target: number, range: Range): Verdict {
  const complete = values.length >= sets;
  return {
    hitTop: complete && values.every((v) => v >= range[1]),
    hitTarget: complete && values.every((v) => v >= target),
  };
}

/** Target lowered by DELOAD_INCREMENTS, never below the range bottom. */
function deloadedTarget(target: number, metric: Metric, range: Range): number {
  return Math.max(range[0], target - DELOAD_INCREMENTS * targetIncrement(metric));
}

function ladderOutcome(programme: Programme, state: ExerciseState, values: readonly number[], sets: number): [ExerciseState, ProgressEvent] {
  const progression = getProgression(state.exerciseId);
  const metric = getStep(progression, state.stepIndex).metric;
  const range = rangeFor(programme.goal, progression.family, metric);
  const { hitTop, hitTarget } = judge(values, sets, state.target, range);
  const rangeBottomAt = (index: number) => rangeFor(programme.goal, progression.family, getStep(progression, index).metric)[0];

  if (hitTop) {
    const next = nextAvailableStep(progression, state.stepIndex, programme.equipment);
    if (next === null) return [{ ...state, target: range[1], misses: 0 }, 'maxed'];
    return [{ ...state, stepIndex: next, target: rangeBottomAt(next), misses: 0 }, 'step_up'];
  }
  if (hitTarget) {
    return [{ ...state, target: Math.min(range[1], state.target + targetIncrement(metric)), misses: 0 }, 'target_up'];
  }

  const misses = state.misses + 1;
  if (misses < MISSES_BEFORE_DELOAD) return [{ ...state, misses }, 'hold'];

  // Stalled: lower the target; already at the range bottom → one rung down.
  if (state.target > range[0]) {
    return [{ ...state, target: deloadedTarget(state.target, metric, range), misses: 0 }, 'deload'];
  }
  const previous =
    previousAvailableStep(progression, state.stepIndex, programme.equipment) ?? waitingIndex(progression, state.stepIndex);
  if (previous === null) return [{ ...state, misses: 0 }, 'hold'];
  return [{ ...state, stepIndex: previous, target: rangeBottomAt(previous), misses: 0 }, 'step_down'];
}

function loadedOutcome(programme: Programme, state: ExerciseState, values: readonly number[], sets: number): [ExerciseState, ProgressEvent] {
  const exercise = getLoadedExercise(state.exerciseId);
  const range = rangeFor(programme.goal, exercise.family, 'reps');
  const { hitTop, hitTarget } = judge(values, sets, state.target, range);
  const load = state.loadKg ?? 0;
  const maxLoad = programme.maxDumbbellKg ?? load;

  if (hitTop) {
    const heavier = load + loadIncrementKg(load);
    if (heavier > maxLoad) return [{ ...state, target: range[1], misses: 0 }, 'maxed'];
    return [{ ...state, loadKg: heavier, target: range[0], misses: 0 }, 'load_up'];
  }
  if (hitTarget) {
    return [{ ...state, target: Math.min(range[1], state.target + 1), misses: 0 }, 'target_up'];
  }

  const misses = state.misses + 1;
  if (misses < MISSES_BEFORE_DELOAD) return [{ ...state, misses }, 'hold'];
  if (state.target > range[0]) {
    return [{ ...state, target: deloadedTarget(state.target, 'reps', range), misses: 0 }, 'deload'];
  }
  const lighter = load - loadIncrementKg(load - 1);
  if (lighter < 1) return [{ ...state, misses: 0 }, 'hold'];
  return [{ ...state, loadKg: lighter, misses: 0 }, 'deload'];
}

/** Starts the ladders that waited for the top of this exercise (D-66): first doable rung, range bottom. */
function openWaiting(programme: Programme, exerciseId: string): Programme {
  const states = { ...programme.states };
  for (const p of PROGRESSIONS.filter((x) => x.waiting?.opensAfter.includes(exerciseId))) {
    const state = states[p.id];
    if (!state || !isWaiting(state)) continue;
    const index = nextAvailableStep(p, state.stepIndex, programme.equipment);
    if (index === null) continue;
    const target = rangeFor(programme.goal, p.family, getStep(p, index).metric)[0];
    states[p.id] = { ...state, stepIndex: index, target, misses: 0 };
  }
  return refreshTemplates({ ...programme, states });
}

/**
 * Applies one exercise's session result.
 * `values` = reps (or seconds) achieved on each set, in order. Fewer sets than
 * prescribed counts as a missed target. `sets` = sets prescribed this session (it varies
 * with the exercise's block and the time available, D-18); defaults to the goal's sets.
 */
export function applyResult(
  programme: Programme,
  exerciseId: string,
  values: readonly number[],
  sets: number = GOAL_PARAMS[programme.goal].sets,
): ProgressOutcome {
  const state = programme.states[exerciseId];
  if (!state) throw new Error(`No state for exercise ${exerciseId}`);
  if (values.some((v) => !Number.isFinite(v) || v < 0)) throw new Error('Set values must be finite and non-negative');

  const [nextState, event] =
    state.kind === 'ladder' ? ladderOutcome(programme, state, values, sets) : loadedOutcome(programme, state, values, sets);

  const updated: Programme = { ...programme, states: { ...programme.states, [exerciseId]: nextState } };
  if (event === 'maxed') return { programme: openWaiting(updated, exerciseId), event };
  // A rung change can unlock (or re-lock) a ladder, e.g. muscle-up after strict pull-ups.
  const rungChanged = event === 'step_up' || event === 'step_down';
  return { programme: rungChanged ? refreshTemplates(updated) : updated, event };
}
