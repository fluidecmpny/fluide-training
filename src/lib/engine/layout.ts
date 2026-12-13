// Session layout and duration model (D-18).
// Given the exercises of a session, decides each one's block, superset group, sets and rest,
// then estimates how long the session takes. The same order function drives the session
// screen (session/flow.ts), so the estimate and the real queue cannot drift apart.

import { getLoadedExercise, getProgression, getStep, isLadder } from './catalogQueries';
import {
  ACCESSORY_MAX_REST,
  ACCESSORY_SETS,
  COOLDOWN_SECONDS,
  EXTRA_MAIN_SETS,
  GOAL_PARAMS,
  type GoalParams,
  MAX_ACCESSORY_SETS,
  MAX_CIRCUIT_ROUNDS,
  MIN_PAIRED_REST,
  MIN_SETS,
  PAIRED_REST_SHARE,
  rangeFor,
  SECONDS_PER_REP,
  SETUP_SECONDS,
  SKILL_SETS,
  WARMUP_SECONDS,
} from './rules';
import type { Block, Family, Metric, Programme, QueueSlot } from './types';

/** What the layout needs from a programme. */
export type LayoutContext = Pick<Programme, 'goal' | 'sessionMinutes' | 'states'>;

export interface LaidOutExercise {
  exerciseId: string;
  block: Block;
  /** Exercises sharing a group are alternated set by set. */
  group: number;
  sets: number;
  restSeconds: number;
}

/** Number of main exercises: the first three non-skill exercises of a session (see catalog/sessions.ts). */
export const MAIN_EXERCISES = 3;

interface Orderable {
  sets: number;
  restSeconds: number;
  /** Defaults to the item's own index (no superset). */
  group?: number;
}

/**
 * Order of execution.
 * - straight: group by group, in order of first appearance. Inside a group of two
 *   (superset), sets alternate: A1, B1, A2, B2... Each set is followed by its exercise's rest.
 * - circuit: one set of each exercise per round, round rest after each round.
 * No rest after the very last set.
 */
export function sessionOrder(
  items: readonly Orderable[],
  format: GoalParams['format'],
  roundRestSeconds?: number,
): QueueSlot[] {
  const queue: QueueSlot[] = [];
  if (format === 'circuit') {
    const rounds = Math.max(0, ...items.map((p) => p.sets));
    for (let round = 0; round < rounds; round++) {
      items.forEach((p, exerciseIndex) => {
        if (round >= p.sets) return;
        queue.push({ exerciseIndex, setIndex: round, restAfter: p.restSeconds });
      });
      const last = queue[queue.length - 1];
      if (last) last.restAfter = roundRestSeconds ?? last.restAfter;
    }
  } else {
    const groupOf = (i: number) => items[i]!.group ?? i;
    const done = new Set<number>();
    items.forEach((_, i) => {
      const group = groupOf(i);
      if (done.has(group)) return;
      done.add(group);
      const members = items.map((_, j) => j).filter((j) => groupOf(j) === group);
      const sets = Math.max(...members.map((j) => items[j]!.sets));
      for (let setIndex = 0; setIndex < sets; setIndex++) {
        for (const j of members) {
          if (setIndex < items[j]!.sets) queue.push({ exerciseIndex: j, setIndex, restAfter: items[j]!.restSeconds });
        }
      }
    });
  }
  const last = queue[queue.length - 1];
  if (last) last.restAfter = 0;
  return queue;
}

interface ExerciseShape {
  family: Family;
  metric: Metric;
  perSide: boolean;
}

function shapeOf(ctx: LayoutContext, exerciseId: string): ExerciseShape {
  const state = ctx.states[exerciseId];
  if (!state) throw new Error(`Missing state for ${exerciseId}`);
  if (isLadder(exerciseId)) {
    const progression = getProgression(exerciseId);
    const step = getStep(progression, state.stepIndex);
    return { family: progression.family, metric: step.metric, perSide: step.perSide === true };
  }
  const exercise = getLoadedExercise(exerciseId);
  return { family: exercise.family, metric: 'reps', perSide: exercise.perSide === true };
}

/**
 * Seconds of effort for one set. Uses the middle of the range, not the current target,
 * so that the session content does not change every time a target goes up.
 */
function workSeconds(ctx: LayoutContext, exerciseId: string): number {
  const { family, metric, perSide } = shapeOf(ctx, exerciseId);
  const [min, max] = rangeFor(ctx.goal, family, metric);
  const middle = (min + max) / 2;
  const once = metric === 'reps' ? middle * SECONDS_PER_REP : middle;
  return perSide ? once * 2 : once;
}

function roundTo15(seconds: number): number {
  return Math.round(seconds / 15) * 15;
}

/** Minimal layout: blocks, supersets, base sets and rests. */
export function baseLayout(ctx: LayoutContext, exerciseIds: readonly string[]): LaidOutExercise[] {
  const params = GOAL_PARAMS[ctx.goal];
  const shapes = exerciseIds.map((id) => shapeOf(ctx, id));
  let nonSkill = 0;
  const blocks: Block[] = shapes.map((s) => (s.family === 'skill' ? 'skill' : nonSkill++ < MAIN_EXERCISES ? 'main' : 'accessory'));

  if (params.format === 'circuit') {
    return exerciseIds.map((exerciseId, i) => ({
      exerciseId,
      block: blocks[i]!,
      group: i,
      sets: params.sets,
      restSeconds: params.restSeconds,
    }));
  }

  // Supersets: the first two main exercises when they are a pull and a push (antagonists),
  // and the accessories two by two.
  const groups = exerciseIds.map((_, i) => i);
  const mains = blocks.flatMap((b, i) => (b === 'main' ? [i] : []));
  const [m0, m1] = mains;
  if (m0 !== undefined && m1 !== undefined) {
    const families = new Set([shapes[m0]!.family, shapes[m1]!.family]);
    if (families.has('push') && families.has('pull')) groups[m1] = m0;
  }
  const accessories = blocks.flatMap((b, i) => (b === 'accessory' ? [i] : []));
  for (let k = 0; k + 1 < accessories.length; k += 2) groups[accessories[k + 1]!] = accessories[k]!;

  const groupSize = (g: number) => groups.filter((x) => x === g).length;
  return exerciseIds.map((exerciseId, i) => {
    const block = blocks[i]!;
    const sets = block === 'skill' ? SKILL_SETS : block === 'main' ? params.sets : ACCESSORY_SETS;
    const rest = block === 'accessory' ? Math.min(params.restSeconds, ACCESSORY_MAX_REST) : params.restSeconds;
    const paired = groupSize(groups[i]!) > 1;
    return {
      exerciseId,
      block,
      group: groups[i]!,
      sets,
      restSeconds: paired ? Math.max(MIN_PAIRED_REST, roundTo15(rest * PAIRED_REST_SHARE)) : rest,
    };
  });
}

/** Estimated session duration in seconds, warm-up and cool-down included. */
export function estimateSeconds(ctx: LayoutContext, laid: readonly LaidOutExercise[]): number {
  const params = GOAL_PARAMS[ctx.goal];
  const work = laid.map((e) => workSeconds(ctx, e.exerciseId));
  const queue = sessionOrder(laid, params.format, params.roundRestSeconds);
  const sets = queue.reduce((sum, slot) => sum + work[slot.exerciseIndex]! + SETUP_SECONDS + slot.restAfter, 0);
  return WARMUP_SECONDS + sets + COOLDOWN_SECONDS;
}

export function budgetSeconds(ctx: LayoutContext): number {
  return ctx.sessionMinutes * 60;
}

/**
 * Final layout: the base layout, shrunk if even the mandatory exercises overflow, then
 * extra sets while the estimate stays within the announced duration. Main exercises first (one extra set at most), then accessories,
 * one set at a time in turn. Circuits get extra rounds instead.
 */
export function layoutSession(ctx: LayoutContext, exerciseIds: readonly string[]): LaidOutExercise[] {
  const params = GOAL_PARAMS[ctx.goal];
  const budget = budgetSeconds(ctx);
  let laid = baseLayout(ctx, exerciseIds);

  if (params.format === 'circuit') {
    while (laid.length > 0 && laid[0]!.sets < MAX_CIRCUIT_ROUNDS) {
      const next = laid.map((e) => ({ ...e, sets: e.sets + 1 }));
      if (estimateSeconds(ctx, next) > budget) break;
      laid = next;
    }
    return laid;
  }

  // Over budget with the mandatory exercises alone (e.g. figures + 3 main in 30 min):
  // take sets away, skill and main in turn, never below MIN_SETS.
  const shrinkOrder = laid.flatMap((e, i) => (e.block !== 'accessory' ? [i] : [])).reverse();
  let shrunk = true;
  while (shrunk && estimateSeconds(ctx, laid) > budget) {
    shrunk = false;
    for (const i of shrinkOrder) {
      if (estimateSeconds(ctx, laid) <= budget) break;
      if (laid[i]!.sets <= MIN_SETS) continue;
      laid = laid.map((e, j) => (j === i ? { ...e, sets: e.sets - 1 } : e));
      shrunk = true;
    }
  }

  const capOf = (e: LaidOutExercise) =>
    e.block === 'main' ? params.sets + EXTRA_MAIN_SETS : e.block === 'accessory' ? MAX_ACCESSORY_SETS : e.sets;
  const growthOrder = [
    ...laid.flatMap((e, i) => (e.block === 'main' ? [i] : [])),
    ...laid.flatMap((e, i) => (e.block === 'accessory' ? [i] : [])),
  ];
  let changed = true;
  while (changed) {
    changed = false;
    for (const i of growthOrder) {
      const current = laid[i]!;
      if (current.sets >= capOf(current)) continue;
      const next = laid.map((e, j) => (j === i ? { ...e, sets: e.sets + 1 } : e));
      if (estimateSeconds(ctx, next) <= budget) {
        laid = next;
        changed = true;
      }
    }
  }
  return laid;
}
