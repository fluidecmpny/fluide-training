// Session layout and duration model (D-18).
// Given the exercises of a session, decides each one's block, superset group, sets and rest,
// then estimates how long the session takes. The same order function drives the session
// screen (session/flow.ts), so the estimate and the real queue cannot drift apart.

import { getLoadedExercise, getProgression, getStep, isLadder } from './catalogQueries';
import {
  ACCENT_FAMILIES,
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
  MINOR_SETS,
  PAIRED_REST_SHARE,
  rangeFor,
  SECONDS_PER_REP,
  SETUP_SECONDS,
  SKILL_SETS,
  WARMUP_SECONDS,
} from './rules';
import type { Block, Family, Metric, Programme, QueueSlot } from './types';
/** What the layout needs from a programme. */
export type LayoutContext = Pick<Programme, 'goal' | 'secondaryGoal' | 'accent' | 'ageBracket' | 'sessionMinutes' | 'states'>;

export interface LaidOutExercise {
  exerciseId: string;
  block: Block;
  /** Exercises sharing a group are alternated set by set. */
  group: number;
  /** Done in the circuit, round by round (D-25). */
  circuit: boolean;
  sets: number;
  restSeconds: number;
}

/** Usual number of main exercises: the first three non-skill exercises of a session (see catalog/sessions.ts). A composed session may have fewer (D-41). */
export const MAIN_EXERCISES = 3;

/** A circuit always runs with the « Affinage » settings, whether it is the main goal or the second one (D-25). */
const CIRCUIT_PARAMS = GOAL_PARAMS.toning;

/** Figures keep the « Callisthénie » rest whatever the main goal: they need to be done fresh (D-25). */
const SKILL_REST_SECONDS = GOAL_PARAMS.skills.restSeconds;

interface Orderable {
  sets: number;
  restSeconds: number;
  /** Defaults to the item's own index (no superset). */
  group?: number;
  /** Defaults to `format === 'circuit'`. */
  circuit?: boolean;
}

/**
 * Order of execution. Straight sets first, then the circuit (the engine always puts the
 * circuit exercises last, D-25).
 * - straight: group by group, in order of first appearance. Inside a group of two
 *   (superset), sets alternate: A1, B1, A2, B2... Each set is followed by its exercise's rest.
 * - circuit: one set of each exercise per round, round rest after each round.
 * No rest after the very last set.
 */
export function sessionOrder(
  items: readonly Orderable[],
  format: GoalParams['format'],
  roundRestSeconds: number = CIRCUIT_PARAMS.roundRestSeconds!,
): QueueSlot[] {
  const queue: QueueSlot[] = [];
  const indices = items.map((_, i) => i);
  const inCircuit = (i: number) => items[i]!.circuit ?? format === 'circuit';
  const straight = indices.filter((i) => !inCircuit(i));
  const circuit = indices.filter(inCircuit);

  const groupOf = (i: number) => items[i]!.group ?? i;
  const done = new Set<number>();
  for (const i of straight) {
    const group = groupOf(i);
    if (done.has(group)) continue;
    done.add(group);
    const members = straight.filter((j) => groupOf(j) === group);
    const sets = Math.max(...members.map((j) => items[j]!.sets));
    for (let setIndex = 0; setIndex < sets; setIndex++) {
      for (const j of members) {
        if (setIndex < items[j]!.sets) queue.push({ exerciseIndex: j, setIndex, restAfter: items[j]!.restSeconds });
      }
    }
  }

  const rounds = Math.max(0, ...circuit.map((i) => items[i]!.sets));
  for (let round = 0; round < rounds; round++) {
    for (const i of circuit) {
      if (round < items[i]!.sets) queue.push({ exerciseIndex: i, setIndex: round, restAfter: items[i]!.restSeconds });
    }
    const last = queue[queue.length - 1];
    if (last) last.restAfter = roundRestSeconds;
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

/**
 * Which exercises run as a circuit (D-25): everything but the figures when the main goal is
 * a circuit; the accessories when « Affinage » is the second goal. Figures never do.
 */
function circuitBlocks(ctx: LayoutContext): ReadonlySet<Block> {
  if (GOAL_PARAMS[ctx.goal].format === 'circuit') return new Set<Block>(['main', 'accessory']);
  if (ctx.secondaryGoal === 'toning') return new Set<Block>(['accessory']);
  return new Set<Block>();
}

/** Minimal layout: blocks, supersets, base sets and rests. */
export function baseLayout(ctx: LayoutContext, exerciseIds: readonly string[], mainCount: number = MAIN_EXERCISES): LaidOutExercise[] {
  const params = GOAL_PARAMS[ctx.goal];
  const mainIsCircuit = params.format === 'circuit';
  const shapes = exerciseIds.map((id) => shapeOf(ctx, id));
  let nonSkill = 0;
  const blocks: Block[] = shapes.map((s) => (s.family === 'skill' ? 'skill' : nonSkill++ < mainCount ? 'main' : 'accessory'));
  const circuitSet = circuitBlocks(ctx);
  const circuit = blocks.map((b) => circuitSet.has(b));

  // Supersets (straight sets only): the first two main exercises when they are a pull and
  // a push (antagonists), and the accessories two by two.
  const groups = exerciseIds.map((_, i) => i);
  const mains = blocks.flatMap((b, i) => (b === 'main' && !circuit[i] ? [i] : []));
  const [m0, m1] = mains;
  if (m0 !== undefined && m1 !== undefined) {
    const families = new Set([shapes[m0]!.family, shapes[m1]!.family]);
    if (families.has('push') && families.has('pull')) groups[m1] = m0;
  }
  const accessories = blocks.flatMap((b, i) => (b === 'accessory' && !circuit[i] ? [i] : []));
  for (let k = 0; k + 1 < accessories.length; k += 2) groups[accessories[k + 1]!] = accessories[k]!;

  const groupSize = (g: number) => groups.filter((x) => x === g).length;
  const minor = ctx.ageBracket === 'minor';
  return exerciseIds.map((exerciseId, i) => {
    const block = blocks[i]!;
    if (block === 'skill') return { exerciseId, block, group: i, circuit: false, sets: minor ? MINOR_SETS : SKILL_SETS, restSeconds: SKILL_REST_SECONDS };
    if (circuit[i]) {
      // Whole session as a circuit: the goal's rounds. Closing circuit: starts like accessories.
      const sets = minor ? MINOR_SETS : mainIsCircuit ? params.sets : ACCESSORY_SETS;
      return { exerciseId, block, group: i, circuit: true, sets, restSeconds: CIRCUIT_PARAMS.restSeconds };
    }
    const sets = minor ? MINOR_SETS : block === 'main' ? params.sets : ACCESSORY_SETS;
    const rest = straightRest(params, block);
    const paired = groupSize(groups[i]!) > 1;
    return {
      exerciseId,
      block,
      group: groups[i]!,
      circuit: false,
      sets,
      restSeconds: paired ? Math.max(MIN_PAIRED_REST, roundTo15(rest * PAIRED_REST_SHARE)) : rest,
    };
  });
}

/** Rest after a straight set done alone (not in a superset). */
function straightRest(params: GoalParams, block: Block): number {
  return block === 'accessory' ? Math.min(params.restSeconds, ACCESSORY_MAX_REST) : params.restSeconds;
}

interface DayItem extends Orderable {
  block: Block;
  group: number;
  circuit: boolean;
}

/**
 * Exercises removed for today (D-31, B2): their sets drop to 0, the others keep theirs (the
 * session gets shorter rather than padded). A superset partner left alone gets back the rest
 * of a set done alone. Positions are kept, so a session queue stays indexed like the list.
 */
export function removeFromDay<T extends DayItem>(ctx: Pick<LayoutContext, 'goal'>, items: readonly T[], removed: readonly number[]): T[] {
  const params = GOAL_PARAMS[ctx.goal];
  const gone = new Set(removed);
  return items.map((item, i) => {
    if (gone.has(i)) return { ...item, sets: 0 };
    if (item.circuit || item.block === 'skill') return item;
    const partners = items.flatMap((other, j) => (j !== i && !other.circuit && other.group === item.group ? [j] : []));
    if (partners.length === 0 || !partners.every((j) => gone.has(j))) return item;
    return { ...item, restSeconds: straightRest(params, item.block) };
  });
}

/** Estimated session duration in seconds, warm-up and cool-down included. */
export function estimateSeconds(ctx: LayoutContext, laid: readonly LaidOutExercise[]): number {
  const work = laid.map((e) => workSeconds(ctx, e.exerciseId));
  const queue = sessionOrder(laid, 'straight', CIRCUIT_PARAMS.roundRestSeconds);
  const sets = queue.reduce((sum, slot) => sum + work[slot.exerciseIndex]! + SETUP_SECONDS + slot.restAfter, 0);
  return WARMUP_SECONDS + sets + COOLDOWN_SECONDS;
}

export function budgetSeconds(ctx: LayoutContext): number {
  return ctx.sessionMinutes * 60;
}

/**
 * Final layout: the base layout, shrunk if even the figures and main exercises overflow, then
 * extra sets while the estimate stays within the announced duration. Main exercises first (one extra set at most), then accessories,
 * one set at a time in turn; in each block, the accented area is served first (D-56). Circuit exercises grow together, one round at a time.
 * Under 18 (D-60), the base layout is final: two sets each, spare time is not filled.
 */
export function layoutSession(ctx: LayoutContext, exerciseIds: readonly string[], mainCount: number = MAIN_EXERCISES): LaidOutExercise[] {
  const params = GOAL_PARAMS[ctx.goal];
  const budget = budgetSeconds(ctx);
  let laid = baseLayout(ctx, exerciseIds, mainCount);
  if (ctx.ageBracket === 'minor') return laid;
  const circuitIndices = laid.flatMap((e, i) => (e.circuit ? [i] : []));
  const addRound = (from: LaidOutExercise[]) => from.map((e) => (e.circuit ? { ...e, sets: e.sets + 1 } : e));

  if (params.format === 'circuit') {
    while (circuitIndices.length > 0 && laid[circuitIndices[0]!]!.sets < MAX_CIRCUIT_ROUNDS) {
      const next = addRound(laid);
      if (estimateSeconds(ctx, next) > budget) break;
      laid = next;
    }
    return laid;
  }

  // Over budget with the mandatory exercises alone (e.g. figures + 3 main in 30 min):
  // take sets away, skill and main in turn, never below MIN_SETS. Accessories do not count here:
  // one added by the user (D-41) makes the session longer, never the main block smaller.
  const mandatorySeconds = () => estimateSeconds(ctx, laid.map((e) => (e.block === 'accessory' ? { ...e, sets: 0 } : e)));
  const shrinkOrder = laid.flatMap((e, i) => (e.block !== 'accessory' ? [i] : [])).reverse();
  let shrunk = true;
  while (shrunk && mandatorySeconds() > budget) {
    shrunk = false;
    for (const i of shrinkOrder) {
      if (mandatorySeconds() <= budget) break;
      if (laid[i]!.sets <= MIN_SETS) continue;
      laid = laid.map((e, j) => (j === i ? { ...e, sets: e.sets - 1 } : e));
      shrunk = true;
    }
  }

  // A growth step adds one set to one straight exercise, or one round to the whole circuit.
  const capOf = (e: LaidOutExercise) =>
    e.block === 'main' ? params.sets + EXTRA_MAIN_SETS : e.block === 'accessory' ? MAX_ACCESSORY_SETS : e.sets;
  const accented = (i: number) => ctx.accent !== undefined && ACCENT_FAMILIES[ctx.accent].includes(shapeOf(ctx, exerciseIds[i]!).family);
  const straightSteps = (block: Block) => {
    const indices = laid.flatMap((e, i) => (e.block === block && !e.circuit ? [i] : []));
    return [...indices.filter(accented), ...indices.filter((i) => !accented(i))].map((i) => [i]);
  };
  const steps: number[][] = [
    ...straightSteps('main'),
    ...straightSteps('accessory'),
    ...(circuitIndices.length > 0 ? [circuitIndices] : []),
  ];
  let changed = true;
  while (changed) {
    changed = false;
    for (const step of steps) {
      if (step.some((i) => laid[i]!.sets >= capOf(laid[i]!))) continue;
      const next = laid.map((e, j) => (step.includes(j) ? { ...e, sets: e.sets + 1 } : e));
      if (estimateSeconds(ctx, next) <= budget) {
        laid = next;
        changed = true;
      }
    }
  }
  return laid;
}
