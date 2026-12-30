// Tuning parameters of the engine. Every number that shapes a programme lives here,
// so that a coach can review them in one place.
// TODO: have these values reviewed by a qualified coach (MANDAT, garde-fous).

import type { Accent, AgeBracket, Equipment, Family, Goal, Metric, Programme, SecondaryGoal, SessionMinutes } from './types';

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
  // Sets and rests checked against ACSM 2026 (« at least two sets per exercise », 2-3 sets for
  // strength) and the ACSM 2009 abstract (heavy loads: 3-5 min; hypertrophy: 1-2 min;
  // endurance: < 90 s). D-19.
  strength: { label: 'Force', sets: 3, repRange: [4, 8], holdRange: [10, 20], restSeconds: 180, format: 'straight' },
  hypertrophy: { label: 'Prise de muscle', sets: 3, repRange: [8, 12], holdRange: [20, 40], restSeconds: 90, format: 'straight' },
  endurance: { label: 'Endurance', sets: 3, repRange: [15, 25], holdRange: [30, 60], restSeconds: 45, format: 'straight' },
  skills: { label: 'Callisthénie', sets: 3, repRange: [5, 8], holdRange: [10, 30], restSeconds: 120, format: 'straight' },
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

/** Names of the second goals (D-25), as shown at the bilan and on the dashboard. */
export const SECONDARY_GOAL_LABELS: Record<SecondaryGoal, string> = { skills: 'Figures', toning: 'Circuit final' };

/**
 * Second goals offered at the bilan for a main goal. No closing circuit under « Force » (D-38): it
 * keeps the main goal's 4-8 reps with 30 s of rest, which trains neither. Only the offer is
 * restricted: programmes and backups that already combine them stay valid.
 */
export function secondaryGoalsFor(goal: Goal): SecondaryGoal[] {
  return (Object.keys(SECONDARY_GOAL_LABELS) as SecondaryGoal[]).filter(
    (s) => s !== goal && !(goal === 'strength' && s === 'toning'),
  );
}

/**
 * Goals offered at the bilan for an age bracket (D-55). No « Force » under 18: its 4-8 reps are far
 * from the 10-15 easy ones advised to start with (PMC3445252).
 */
export function goalsFor(ageBracket?: AgeBracket): Goal[] {
  return (Object.keys(GOAL_PARAMS) as Goal[]).filter((g) => !(ageBracket === 'minor' && g === 'strength'));
}

/** Equipment inside a sentence. */
export const EQUIPMENT_NAMES: Record<Equipment, string> = {
  pullup_bar: 'barre de traction',
  dumbbells: 'haltères',
  bands: 'élastiques',
  kettlebell: 'kettlebell',
  swiss_ball: 'swiss ball',
  ab_wheel: 'roue abdominale',
  rings: 'anneaux',
  jump_rope: 'corde à sauter',
  rower: 'rameur',
};

export const AGE_LABELS: Record<AgeBracket, string> = { minor: 'Moins de 18 ans', adult: '18 à 64 ans', senior: '65 ans et plus' };

/** Families each accent gives priority to (D-56). */
export const ACCENT_FAMILIES: Record<Accent, readonly Family[]> = { upper: ['push', 'pull'], legs: ['legs'], core: ['core'] };

export const ACCENT_LABELS: Record<Accent, string> = { upper: 'Haut du corps', legs: 'Jambes et fessiers', core: 'Gainage' };

/**
 * Accent PROPOSED from the optional answer on sex (D-54, D-56), always editable: an average
 * preference (Nuzzo 2023), nothing about the person. The answer itself is never stored.
 */
export const PROFILE_ACCENTS: Record<'female' | 'male', Accent> = { female: 'legs', male: 'upper' };

/** « Force », or « Force + Figures » when there is a second goal. */
export function goalsLabel(goals: Pick<Programme, 'goal' | 'secondaryGoal'>): string {
  const main = GOAL_PARAMS[goals.goal].label;
  return goals.secondaryGoal ? `${main} + ${SECONDARY_GOAL_LABELS[goals.secondaryGoal]}` : main;
}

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

/**
 * Dumbbell load increment, per hand, in kg (D-19). ACSM 2009 advises +2-10 %; home dumbbells
 * rarely step below 1 kg, so light loads progress by 1 kg (above 10 % under 10 kg) and
 * loads from 20 kg by 2 kg.
 */
export function loadIncrementKg(loadKg: number): number {
  return loadKg < 20 ? 1 : 2;
}

/** Default starting load: this share of the heaviest dumbbell owned. */
export const START_LOAD_SHARE = 0.4;

/** Weeks between two re-tests. */
export const RETEST_EVERY_WEEKS = 6;

/** Rest between two max tests, in seconds: top of the « 2 à 3 minutes » advised at the bilan. */
export const RETEST_REST_SECONDS = 180;

/** Duration estimate of a re-test: a max is counted as this multiple of the working target. */
export const RETEST_MAX_OVER_TARGET = 2;

/**
 * Max exercises per session, by available time.
 * TODO: unused since D-18 (the session is now filled by estimated duration); remove with fluideadmin's approval.
 */
export const EXERCISES_PER_SESSION: Record<30 | 45 | 60, number> = { 30: 4, 45: 5, 60: 6 };

/** Sessions per week accepted by the generator. */
export const MIN_SESSIONS_PER_WEEK = 2;
export const MAX_SESSIONS_PER_WEEK = 6;

/**
 * From this many sessions a week, the upper / lower split replaces A/B (D-47). At 5 or 6, each half
 * is trained about as often as the whole body at 3 a week.
 */
export const SPLIT_FROM_SESSIONS = 5;

/** Durations offered (D-47). No 90 min: almost no equipment fills it. */
export const SESSION_MINUTES: readonly SessionMinutes[] = [30, 45, 60, 75];

/** A proposed session this many minutes shorter than announced is explained to the user (D-47). */
export const UNFILLED_MINUTES = 10;

// Dashboard & exercise list (stats.ts). Proposed by Claude in S04, not reviewed by a coach.

/** Consecutive missed sessions from which an exercise is shown as stuck (the deload comes at MISSES_BEFORE_DELOAD). */
export const STUCK_AFTER_MISSES = 2;

/** An exercise counts as progressing if it moved up in one of its last N sessions. */
export const PROGRESS_LOOKBACK_SESSIONS = 3;

// Session anatomy and duration model (D-18). Proposed by Claude in S05, not reviewed by a coach.

/**
 * Said in full in the « Comment faire » sheet, in short on every set (D-70). Reps: ACSM 2026, « a target of 2–3 repetitions in reserve »; failure is not
 * needed. Timed sets have no repetition to keep: same idea in seconds, not sourced.
 */
export const EFFORT_CUES: Record<Metric, string> = {
  reps: 'Arrête-toi quand il te reste 2 répétitions en réserve.',
  seconds: 'Arrête-toi avant que ta technique se dégrade, avec quelques secondes en réserve.',
};
export const EFFORT_REMINDERS: Record<Metric, string> = {
  reps: 'Garde 2 répétitions en réserve.',
  seconds: 'Garde quelques secondes en réserve.',
};

/** Warm-up and cool-down durations, counted in the session time (coaching practice, not sourced). */
export const WARMUP_SECONDS = 360;
export const COOLDOWN_SECONDS = 180;

/** Time per repetition: ACSM 2009, moderate velocity « 1-2 s CON; 1-2 s ECC ». */
export const SECONDS_PER_REP = 3;

/** Getting into position, changing station, writing down the set. */
export const SETUP_SECONDS = 15;

/** Sets for skill work (figures), done first, fresh. */
export const SKILL_SETS = 4;

/** Floor when a session must shrink to fit: ACSM 2026, « at least two sets per exercise ». */
export const MIN_SETS = 2;

/** Accessory sets: ACSM 2026, « at least two sets per exercise ». Topped up to the max if time allows. */
export const ACCESSORY_SETS = 2;
export const MAX_ACCESSORY_SETS = 3;

/**
 * Under 18 (D-60): every exercise, figures and circuit rounds included, gets two sets and never more.
 * PMC3445252: « Youth strength training programs should start with 1 to 2 sets per exercise ».
 */
export const MINOR_SETS = 2;

/** Main exercises can get one set above the goal's sets if time allows. */
export const EXTRA_MAIN_SETS = 1;

/** Accessories are lighter work: their rest is capped. */
export const ACCESSORY_MAX_REST = 90;

/** In a superset, each exercise is followed by half the rest: each muscle still rests the full time plus the other set. */
export const PAIRED_REST_SHARE = 0.5;
export const MIN_PAIRED_REST = 30;

/** Circuit rounds can be topped up to this many if time allows. */
export const MAX_CIRCUIT_ROUNDS = 4;
