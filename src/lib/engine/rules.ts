// Tuning parameters of the engine. Every number that shapes a programme lives here,
// so that a coach can review them in one place.
// TODO: have these values reviewed by a qualified coach (MANDAT, garde-fous).

import type { Family, Goal, Metric } from './types';

export type Range = readonly [min: number, max: number];

export interface GoalParams {
  label: string;
  /** Sets per exercise (or rounds, for a circuit). */
  sets: number;
  repRange: Range;
  holdRange: Range;
  /** Rest after each set (straight sets) or after each exercise (circuit), in seconds. */
  restSeconds: number;
  /** `circuit` = chain the exercises, rest between rounds. */
  format: 'straight' | 'circuit';
  /** Rest between two circuit rounds, in seconds (circuit only). */
  roundRestSeconds?: number;
}

export const GOAL_PARAMS: Record<Goal, GoalParams> = {
  strength: { label: 'Force', sets: 4, repRange: [4, 8], holdRange: [10, 20], restSeconds: 150, format: 'straight' },
  hypertrophy: { label: 'Prise de muscle', sets: 3, repRange: [8, 12], holdRange: [20, 40], restSeconds: 90, format: 'straight' },
  endurance: { label: 'Endurance', sets: 3, repRange: [15, 25], holdRange: [30, 60], restSeconds: 45, format: 'straight' },
  skills: { label: 'Callisthénie', sets: 4, repRange: [5, 8], holdRange: [10, 30], restSeconds: 120, format: 'straight' },
  toning: {
    label: 'Affinage silhouette',
    sets: 3,
    repRange: [12, 20],
    holdRange: [30, 45],
    restSeconds: 30,
    format: 'circuit',
    roundRestSeconds: 90,
  },
};

/** Figures (skill family) are trained in low reps / short holds, whatever the goal. */
const SKILL_REP_RANGE: Range = [3, 6];
const SKILL_HOLD_RANGE: Range = [10, 30];

/** Working range for an exercise, given the goal, its family and its metric. */
export function rangeFor(goal: Goal, family: Family, metric: Metric): Range {
  if (family === 'skill') return metric === 'reps' ? SKILL_REP_RANGE : SKILL_HOLD_RANGE;
  const params = GOAL_PARAMS[goal];
  return metric === 'reps' ? params.repRange : params.holdRange;
}

/** Target increase after a successful session: +1 rep or +5 seconds. */
export function targetIncrement(metric: Metric): number {
  return metric === 'reps' ? 1 : 5;
}

/** Placement: the working target is this share of the tested max. */
export const WORKING_SHARE_OF_MAX = 0.7;

/** Placement: a max at least this multiple of the range top moves the user one rung up. */
export const STEP_UP_MAX_MULTIPLIER = 2;

/** Consecutive missed sessions before a deload. */
export const MISSES_BEFORE_DELOAD = 3;

/** Deload size, in target increments. */
export const DELOAD_INCREMENTS = 2;

/** Dumbbell load increment, per hand, in kg. */
export const LOAD_INCREMENT_KG = 2;

/** Default starting load: this share of the heaviest dumbbell owned. */
export const START_LOAD_SHARE = 0.4;

/** Weeks between two re-tests. */
export const RETEST_EVERY_WEEKS = 6;

/** Max exercises per session, by available time. */
export const EXERCISES_PER_SESSION: Record<30 | 45 | 60, number> = { 30: 4, 45: 5, 60: 6 };

/** Sessions per week accepted by the generator. */
export const MIN_SESSIONS_PER_WEEK = 2;
export const MAX_SESSIONS_PER_WEEK = 4;

// Dashboard & exercise list (stats.ts). Proposed by Claude in S04, not reviewed by a coach.

/** Consecutive missed sessions from which an exercise is shown as stuck (the deload comes at MISSES_BEFORE_DELOAD). */
export const STUCK_AFTER_MISSES = 2;

/** An exercise counts as progressing if it moved up in one of its last N sessions. */
export const PROGRESS_LOOKBACK_SESSIONS = 3;
