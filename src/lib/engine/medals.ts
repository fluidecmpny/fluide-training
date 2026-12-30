// Medals for regularity and progress (D-71), computed from the history like the records (D-35):
// nothing is stored, and past sessions count.
//
// Rules that must hold:
// - a medal is never lost: every count only grows, whatever happens next (missed weeks, a level
//   down, a new bilan). So once online, a threshold can be lowered but never raised, and a medal
//   can be added but never removed;
// - held weeks are counted in total, never in a row: one missed session must not cost months;
// - nothing for the volume, nor for sessions beyond the rhythm chosen (D-26, D-68).
// Thresholds: simulated on three profiles (AUDITS/A03.md), not sourced.

import { getProgression, isLadder } from './catalogQueries';
import { daysBetween } from './retest';
import { heldWeekDates, type SessionWithEvents } from './stats';
import type { IsoDate, RetestRecord, RetestResult, RhythmChange } from './types';

export type MedalGroup = 'regularity' | 'progress';
type Count = 'sessions' | 'weeks' | 'comebacks' | 'levels' | 'tops' | 'retests';

export interface MedalDefinition {
  id: string;
  group: MedalGroup;
  name: string;
  count: Count;
  /** Earned once the count reaches this. */
  goal: number;
}

export const COMEBACK_AFTER_DAYS = 14;

export const MEDALS: readonly MedalDefinition[] = [
  { id: 'first_session', group: 'regularity', name: 'Première séance', count: 'sessions', goal: 1 },
  { id: 'weeks_1', group: 'regularity', name: '1 semaine tenue', count: 'weeks', goal: 1 },
  { id: 'weeks_4', group: 'regularity', name: '4 semaines tenues', count: 'weeks', goal: 4 },
  { id: 'weeks_12', group: 'regularity', name: '12 semaines tenues', count: 'weeks', goal: 12 },
  { id: 'weeks_26', group: 'regularity', name: '26 semaines tenues', count: 'weeks', goal: 26 },
  { id: 'weeks_52', group: 'regularity', name: '52 semaines tenues', count: 'weeks', goal: 52 },
  { id: 'comeback', group: 'regularity', name: 'De retour', count: 'comebacks', goal: 1 },
  { id: 'levels_1', group: 'progress', name: 'Premier niveau monté', count: 'levels', goal: 1 },
  { id: 'levels_5', group: 'progress', name: '5 niveaux montés', count: 'levels', goal: 5 },
  { id: 'levels_15', group: 'progress', name: '15 niveaux montés', count: 'levels', goal: 15 },
  { id: 'ladder_top', group: 'progress', name: 'Premier sommet', count: 'tops', goal: 1 },
  { id: 'first_retest', group: 'progress', name: 'Premier nouveau test', count: 'retests', goal: 1 },
];

export interface Medal extends MedalDefinition {
  /** Day it was earned, null if not yet. */
  earnedOn: IsoDate | null;
  /** How far the count is, never above `goal`. */
  current: number;
}

// Minimal shape of the history (the engine does not import from `session/`).
export interface MedalSession extends SessionWithEvents {
  exercises: readonly { exerciseId: string; name: string; event: SessionWithEvents['exercises'][number]['event'] }[];
}

export interface MedalSource {
  history: readonly MedalSession[];
  retests: readonly RetestRecord[];
  rhythm: readonly RhythmChange[];
}

const byDate = (a: IsoDate, b: IsoDate) => (a < b ? -1 : a > b ? 1 : 0);

/** Days on which training resumed after COMEBACK_AFTER_DAYS or more without any. */
function comebackDates(days: readonly IsoDate[]): IsoDate[] {
  return days.filter((day, i) => i > 0 && daysBetween(days[i - 1]!, day) >= COMEBACK_AFTER_DAYS);
}

function movedUp(r: RetestResult): boolean {
  if (!isLadder(r.progressionId)) return false;
  const { steps } = getProgression(r.progressionId);
  const indexOf = (stepId: string) => steps.findIndex((s) => s.id === stepId);
  return indexOf(r.before.stepId) >= 0 && indexOf(r.after.stepId) > indexOf(r.before.stepId);
}

/** Each variant left for a harder one, once: going down and up again is not a new level. */
function levelDates({ history, retests }: MedalSource): IsoDate[] {
  const climbs = [
    ...history.flatMap((s) => s.exercises.filter((e) => e.event === 'step_up').map((e) => ({ date: s.date, key: `${e.exerciseId}|${e.name}` }))),
    ...retests.flatMap((t) => t.results.filter(movedUp).map((r) => ({ date: t.date, key: `${r.progressionId}|${r.name}` }))),
  ].sort((a, b) => byDate(a.date, b.date));
  const seen = new Set<string>();
  return climbs.filter(({ key }) => !seen.has(key) && seen.add(key)).map((c) => c.date);
}

/** Every medal, in display order, earned or not. */
export function medals(source: MedalSource): Medal[] {
  const { history, retests, rhythm } = source;
  const trained = [...history, ...retests];
  const sorted = (dates: IsoDate[]) => dates.sort(byDate);
  const dates: Record<Count, IsoDate[]> = {
    sessions: sorted(history.map((s) => s.date)),
    weeks: heldWeekDates(trained, rhythm),
    comebacks: comebackDates(sorted(trained.map((s) => s.date))),
    levels: levelDates(source),
    // Top of a ladder only: the heaviest dumbbell owned says more about the shop than the level.
    tops: sorted(history.flatMap((s) => (s.exercises.some((e) => e.event === 'maxed' && isLadder(e.exerciseId)) ? [s.date] : []))),
    retests: sorted(retests.map((r) => r.date)),
  };
  return MEDALS.map((m) => ({ ...m, earnedOn: dates[m.count][m.goal - 1] ?? null, current: Math.min(m.goal, dates[m.count].length) }));
}

/** Medals earned in `after` and not yet in `before`: what a session or a re-test just brought. */
export function newMedals(before: MedalSource, after: MedalSource): Medal[] {
  const already = new Set(medals(before).filter((m) => m.earnedOn !== null).map((m) => m.id));
  return medals(after).filter((m) => m.earnedOn !== null && !already.has(m.id));
}
