// Types for an in-progress or finished training session.

import type { IsoDate, Metric, ProgressEvent, QueueSlot } from '../engine/types';

/** One set slot in the session queue (same shape as stored since v1). */
export type SetSlot = QueueSlot;

/** A session being performed. Persisted so that a reload resumes it. */
export interface ActiveSession {
  date: IsoDate;
  templateId: string;
  /** Position in `queue` of the next set to perform. */
  cursor: number;
  queue: SetSlot[];
  /** Achieved value per exercise, per set, indexed like the prescriptions. */
  values: number[][];
  /** Epoch ms at which the current rest ends, or null when not resting. */
  restEndsAt: number | null;
  /**
   * Added in v5 (D-32): today's exercises when the list was edited (D-31, D-41). Absent = the
   * template's exercises. Removed exercises are not listed apart: they simply have no set in
   * `queue`.
   */
  exercises?: string[];
  /** Added in v6 (D-42): main exercises of today's list, when it is not the usual three. Goes with `exercises`. */
  mainCount?: number;
}

/** A re-test being done (v7, D-46). Persisted so that a reload resumes it. */
export interface ActiveRetest {
  date: IsoDate;
  /** The tests to do, in order, each on the rung current at the start. */
  tests: { progressionId: string; stepId: string }[];
  /** One entry per test already passed: the max, or null when skipped. */
  results: (number | null)[];
  /** Epoch ms at which the current rest ends, or null when not resting. */
  restEndsAt: number | null;
}

/** One exercise in a finished session, as kept in the history. */
export interface ExerciseRecord {
  exerciseId: string;
  name: string;
  metric: Metric;
  target: number;
  loadKg?: number;
  values: number[];
  event: ProgressEvent;
}

export interface SessionRecord {
  date: IsoDate;
  templateId: string;
  exercises: ExerciseRecord[];
}
