// Personal records and progress curves (D-35), computed from the session history.
// Pure: nothing is stored, everything is read back from what the history already keeps
// (the variant name and the value of every set), so no schema change.
//
// A record compares like with like:
// - ladders: best single set on the SAME variant (a harder variant restarts lower, which is
//   progress, not a lost record); the first session on a variant is not a record;
// - dumbbells: best single set at the SAME load, plus the heaviest load ever done.
// No volume, no tonnage, no score mixing variants (MANDAT: never the raw volume).

import type { IsoDate, Metric } from './types';

// Minimal shapes of the history (the engine does not import from `session/`).
export interface RecordedExercise {
  exerciseId: string;
  /** Variant done that day (ladders) or exercise name (dumbbells). */
  name: string;
  metric: Metric;
  values: readonly number[];
  loadKg?: number;
}
export interface RecordedSession {
  date: IsoDate;
  exercises: readonly RecordedExercise[];
}

export interface VariantRecord {
  name: string;
  metric: Metric;
  /** Dumbbells: the load this record was set at. */
  loadKg?: number;
  /** Best single set: reps or seconds. */
  best: number;
  /** First date this best was reached. */
  date: IsoDate;
}

export interface ExerciseRecords {
  /** One entry per variant (or per load for dumbbells), in order of first appearance. */
  variants: VariantRecord[];
  /** Heaviest load done with at least one set (dumbbells only). */
  maxLoadKg?: number;
}

export type NewRecord =
  | { exerciseId: string; kind: 'set'; best: number; previous: number }
  | { exerciseId: string; kind: 'load'; loadKg: number; previous: number };

export interface ProgressPoint {
  date: IsoDate;
  name: string;
  metric: Metric;
  loadKg?: number;
  /** Best single set of that session. */
  best: number;
}

/**
 * Same variant, same metric, same load: only these are compared. A dumbbell exercise is told by
 * its load alone (entries are already of one exercise), so renaming it keeps its records.
 */
function keyOf(e: { name: string; metric: Metric; loadKg?: number }): string {
  return e.loadKg !== undefined ? `${e.metric}|${e.loadKg} kg` : `${e.name}|${e.metric}`;
}

/** Oldest first; sessions on the same date keep their order. */
function chronological<T extends RecordedSession>(history: readonly T[]): T[] {
  return [...history].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** Entries of one exercise that have at least one logged set (removed exercises have none). */
function performed(history: readonly RecordedSession[], exerciseId: string): { date: IsoDate; e: RecordedExercise }[] {
  return chronological(history).flatMap((s) =>
    s.exercises.filter((e) => e.exerciseId === exerciseId && e.values.length > 0).map((e) => ({ date: s.date, e })),
  );
}

export function exerciseRecords(history: readonly RecordedSession[], exerciseId: string): ExerciseRecords {
  const byKey = new Map<string, VariantRecord>();
  let maxLoadKg: number | undefined;
  for (const { date, e } of performed(history, exerciseId)) {
    const best = Math.max(...e.values);
    const key = keyOf(e);
    const current = byKey.get(key);
    if (!current) {
      byKey.set(key, { name: e.name, metric: e.metric, ...(e.loadKg !== undefined ? { loadKg: e.loadKg } : {}), best, date });
    } else if (best > current.best) {
      byKey.set(key, { ...current, best, date });
    }
    if (e.loadKg !== undefined && (maxLoadKg === undefined || e.loadKg > maxLoadKg)) maxLoadKg = e.loadKg;
  }
  return { variants: [...byKey.values()], ...(maxLoadKg !== undefined ? { maxLoadKg } : {}) };
}

/**
 * Records beaten by `session` against everything before it in `history` (which must not
 * contain it). A first time on a variant or a load sets no 'set' record; a heavier load than
 * ever before is a 'load' record.
 */
export function newRecords(history: readonly RecordedSession[], session: RecordedSession): NewRecord[] {
  const out: NewRecord[] = [];
  for (const e of session.exercises) {
    if (e.values.length === 0) continue;
    const before = exerciseRecords(history, e.exerciseId);
    const best = Math.max(...e.values);
    const same = before.variants.find((v) => keyOf(v) === keyOf(e));
    if (same && best > same.best) out.push({ exerciseId: e.exerciseId, kind: 'set', best, previous: same.best });
    if (e.loadKg !== undefined && before.maxLoadKg !== undefined && e.loadKg > before.maxLoadKg) {
      out.push({ exerciseId: e.exerciseId, kind: 'load', loadKg: e.loadKg, previous: before.maxLoadKg });
    }
  }
  return out;
}

/** One point per session where the exercise was performed: its best set, oldest first. */
export function progressSeries(history: readonly RecordedSession[], exerciseId: string): ProgressPoint[] {
  return performed(history, exerciseId).map(({ date, e }) => ({
    date,
    name: e.name,
    metric: e.metric,
    ...(e.loadKg !== undefined ? { loadKg: e.loadKg } : {}),
    best: Math.max(...e.values),
  }));
}
