// Training statistics for the dashboard and the exercise list.
// Pure: the history and "today" are passed in, never read from storage or the clock.

import { getLoadedExercise, getProgression, getStep, isStepAvailable, nextAvailableStep } from './catalogQueries';
import { loadIncrementKg, PROGRESS_LOOKBACK_SESSIONS, rangeFor, STUCK_AFTER_MISSES } from './rules';
import type { IsoDate, Metric, Programme, ProgressEvent, RhythmChange } from './types';

// Minimal shapes of the session history. The engine must not import from `session/`
// (session depends on engine), so it declares what it reads; SessionRecord satisfies them.
export interface DatedSession {
  date: IsoDate;
}
export interface SessionWithEvents extends DatedSession {
  exercises: readonly { exerciseId: string; event: ProgressEvent }[];
}

// ---------------------------------------------------------------------------
// Calendar helpers (UTC arithmetic on ISO dates: no time zone, no DST surprises)
// ---------------------------------------------------------------------------

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 24 * 60 * 60 * 1000;

function toUtcMs(date: IsoDate): number {
  const ms = ISO_DATE.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN;
  if (Number.isNaN(ms)) throw new Error(`Invalid ISO date: ${date}`);
  return ms;
}

function fromUtcMs(ms: number): IsoDate {
  return new Date(ms).toISOString().slice(0, 10);
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return fromUtcMs(toUtcMs(date) + days * DAY_MS);
}

/** Monday of the week containing `date` (weeks run Monday → Sunday). */
export function weekStart(date: IsoDate): IsoDate {
  const weekday = (new Date(toUtcMs(date)).getUTCDay() + 6) % 7; // Monday = 0
  return addDays(date, -weekday);
}

function sessionsInWeek(history: readonly DatedSession[], monday: IsoDate): number {
  const sunday = addDays(monday, 6);
  return history.filter((s) => s.date >= monday && s.date <= sunday).length;
}

// ---------------------------------------------------------------------------
// Week, month, streak
// ---------------------------------------------------------------------------

export interface WeekSummary {
  /** Monday of the current week. */
  start: IsoDate;
  /** The 7 days, Monday first. */
  days: { date: IsoDate; trained: boolean }[];
  /** Sessions done this week (two sessions on one day count twice). */
  done: number;
  target: number;
}

export function weekSummary(history: readonly DatedSession[], today: IsoDate, sessionsPerWeek: number): WeekSummary {
  const start = weekStart(today);
  const trained = new Set(history.map((s) => s.date));
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, i);
    return { date, trained: trained.has(date) };
  });
  return { start, days, done: sessionsInWeek(history, start), target: sessionsPerWeek };
}

export interface MonthCalendar {
  year: number;
  /** 1 = January. */
  month: number;
  /** Empty cells before day 1 in a Monday-first grid (0 to 6). */
  leadingBlanks: number;
  days: { date: IsoDate; trained: boolean }[];
}

export function monthCalendar(history: readonly DatedSession[], year: number, month: number): MonthCalendar {
  if (!Number.isInteger(month) || month < 1 || month > 12) throw new Error(`Invalid month: ${month}`);
  const first = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-01`;
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate(); // day 0 of next month = last day
  const trained = new Set(history.map((s) => s.date));
  const days = Array.from({ length }, (_, i) => {
    const date = addDays(first, i);
    return { date, trained: trained.has(date) };
  });
  return { year, month, leadingBlanks: (new Date(toUtcMs(first)).getUTCDay() + 6) % 7, days };
}

/**
 * Adds a rhythm chosen on `date`. Several choices on one day: the last one counts. Nothing is
 * added when the target does not move. Entries dated after `date` (phone clock moved back) are
 * replaced, so the list stays in order.
 */
export function recordRhythm(rhythm: readonly RhythmChange[], date: IsoDate, sessionsPerWeek: number): RhythmChange[] {
  const earlier = rhythm.filter((r) => r.from < date);
  if (earlier.at(-1)?.sessionsPerWeek === sessionsPerWeek) return earlier;
  return [...earlier, { from: date, sessionsPerWeek }];
}

/**
 * Sessions to do in the week of `monday` for it to be held. In a week where the rhythm changed,
 * the lowest target: raising it on a Saturday must not lose a week already held.
 * Before the first known rhythm: that first one.
 */
function weekTarget(rhythm: readonly RhythmChange[], monday: IsoDate): number {
  const sunday = addDays(monday, 6);
  const before = rhythm.filter((r) => r.from <= monday).at(-1);
  const during = rhythm.filter((r) => r.from > monday && r.from <= sunday);
  const inForce = before ? [before, ...during] : during;
  const targets = (inForce.length > 0 ? inForce : rhythm.slice(0, 1)).map((r) => r.sessionsPerWeek);
  return Math.max(1, Math.min(...targets));
}

/**
 * Consecutive "held" weeks (sessions done ≥ target), counted back from today.
 * The current week counts once held, and never breaks the streak while it is not over.
 * Each week is judged on the target it had (D-47), see weekTarget.
 */
export function heldWeeksStreak(history: readonly DatedSession[], today: IsoDate, rhythm: readonly RhythmChange[]): number {
  if (history.length === 0 || rhythm.length === 0) return 0;
  const current = weekStart(today);
  let streak = sessionsInWeek(history, current) >= weekTarget(rhythm, current) ? 1 : 0;
  const earliest = history.reduce((min, s) => (s.date < min ? s.date : min), history[0]!.date);
  for (let monday = addDays(current, -7); monday >= weekStart(earliest); monday = addDays(monday, -7)) {
    if (sessionsInWeek(history, monday) < weekTarget(rhythm, monday)) break;
    streak++;
  }
  return streak;
}

/**
 * Every held week since the start, in a row or not (D-71): the day each one reached its target,
 * oldest first. Same judgement as heldWeeksStreak.
 */
export function heldWeekDates(history: readonly DatedSession[], rhythm: readonly RhythmChange[]): IsoDate[] {
  if (rhythm.length === 0) return [];
  const byWeek = new Map<IsoDate, IsoDate[]>();
  for (const date of history.map((s) => s.date).sort()) {
    const monday = weekStart(date);
    byWeek.set(monday, [...(byWeek.get(monday) ?? []), date]);
  }
  return [...byWeek].flatMap(([monday, dates]) => dates[weekTarget(rhythm, monday) - 1] ?? []);
}

// ---------------------------------------------------------------------------
// Exercise status and overview
// ---------------------------------------------------------------------------

/**
 * Badge shown in the exercise list.
 * - `maxed`: nothing left to climb (top rung at range top, or heaviest dumbbell at range top).
 * - `stuck`: missed the target STUCK_AFTER_MISSES sessions in a row (a deload is near).
 * - `ready`: target at the top of the range, one full session away from moving up.
 * - `progressing`: moved up in one of its last PROGRESS_LOOKBACK_SESSIONS sessions.
 * - `steady`: none of the above (new exercise, holding, or just deloaded).
 * When several apply, the first in this list wins.
 */
export type ExerciseStatus = 'maxed' | 'stuck' | 'ready' | 'progressing' | 'steady';

const UP_EVENTS: readonly ProgressEvent[] = ['target_up', 'step_up', 'load_up'];

export interface ExerciseOverview {
  exerciseId: string;
  kind: 'ladder' | 'loaded';
  /** Current rung name (ladders) or exercise name (dumbbells). */
  name: string;
  /** Ladder name, for ladders. */
  ladderName?: string;
  /** 1-based position among the rungs doable with the user's equipment (ladders only). */
  rung?: number;
  rungCount?: number;
  loadKg?: number;
  metric: Metric;
  target: number;
  rangeTop: number;
  status: ExerciseStatus;
}

export function exerciseOverview(
  programme: Programme,
  history: readonly SessionWithEvents[],
  exerciseId: string,
): ExerciseOverview {
  const state = programme.states[exerciseId];
  if (!state) throw new Error(`No state for exercise ${exerciseId}`);

  let base: Omit<ExerciseOverview, 'status'>;
  let atCeiling: boolean;
  if (state.kind === 'ladder') {
    const progression = getProgression(exerciseId);
    const step = getStep(progression, state.stepIndex);
    const doable = progression.steps
      .map((s, i) => [s, i] as const)
      .filter(([s]) => isStepAvailable(s, programme.equipment))
      .map(([, i]) => i);
    const rangeTop = rangeFor(programme.goal, progression.family, step.metric)[1];
    base = {
      exerciseId,
      kind: 'ladder',
      name: step.name,
      ladderName: progression.name,
      rung: doable.filter((i) => i <= state.stepIndex).length,
      rungCount: doable.length,
      metric: step.metric,
      target: state.target,
      rangeTop,
    };
    atCeiling = nextAvailableStep(progression, state.stepIndex, programme.equipment) === null;
  } else {
    const exercise = getLoadedExercise(exerciseId);
    const load = state.loadKg ?? 0;
    base = {
      exerciseId,
      kind: 'loaded',
      name: exercise.name,
      ...(state.loadKg !== undefined ? { loadKg: state.loadKg } : {}),
      metric: 'reps',
      target: state.target,
      rangeTop: rangeFor(programme.goal, exercise.family, 'reps')[1],
    };
    atCeiling = load + loadIncrementKg(load) > (programme.maxDumbbellKg ?? load);
  }

  const atTop = state.target >= base.rangeTop;
  const recentEvents = history
    .flatMap((s) => s.exercises.filter((e) => e.exerciseId === exerciseId).map((e) => ({ date: s.date, event: e.event })))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, PROGRESS_LOOKBACK_SESSIONS)
    .map((e) => e.event);

  let status: ExerciseStatus;
  if (atCeiling && atTop) status = 'maxed';
  else if (state.misses >= STUCK_AFTER_MISSES) status = 'stuck';
  else if (atTop) status = 'ready';
  else if (recentEvents.some((e) => UP_EVENTS.includes(e))) status = 'progressing';
  else status = 'steady';

  return { ...base, status };
}

/** Status only, for callers that do not need the full overview. */
export function exerciseStatus(programme: Programme, history: readonly SessionWithEvents[], exerciseId: string): ExerciseStatus {
  return exerciseOverview(programme, history, exerciseId).status;
}

/** Exercises of the programme, in the order they first appear in the week plan. */
export function programmeExercises(programme: Programme): string[] {
  const seen = new Set<string>();
  for (const templateId of programme.weekPlan) {
    const template = programme.templates.find((t) => t.id === templateId);
    for (const id of template?.exercises ?? []) seen.add(id);
  }
  return [...seen];
}

// ---------------------------------------------------------------------------
// Last performance, shown during a set
// ---------------------------------------------------------------------------

export interface PerformedSession extends DatedSession {
  exercises: readonly { exerciseId: string; name: string; metric: Metric; values: readonly number[]; loadKg?: number }[];
}

export interface LastPerformance {
  date: IsoDate;
  /** Variant done that day: may differ from today's after a step up or down. */
  name: string;
  /** Unit of that variant: a ladder may go from seconds to reps (e.g. dead hang, then scapular pull-ups). */
  metric: Metric;
  values: readonly number[];
  loadKg?: number;
}

/** What the user did on this exercise the last time it was in a session, or null. */
export function lastPerformance(history: readonly PerformedSession[], exerciseId: string): LastPerformance | null {
  for (let i = history.length - 1; i >= 0; i--) {
    const session = history[i]!;
    const done = session.exercises.find((e) => e.exerciseId === exerciseId && e.values.length > 0);
    if (done) {
      return { date: session.date, name: done.name, metric: done.metric, values: done.values, ...(done.loadKg !== undefined ? { loadKg: done.loadKg } : {}) };
    }
  }
  return null;
}
