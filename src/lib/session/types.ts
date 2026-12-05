// Types for an in-progress or finished training session.

import type { IsoDate, Metric, ProgressEvent } from '../engine/types';

/** One set slot in the session queue. */
export interface SetSlot {
  /** Index in the prescription list. */
  exerciseIndex: number;
  /** 0-based set (or round, for a circuit) number. */
  setIndex: number;
  /** Rest after this set, in seconds (0 = none, e.g. last set of the session). */
  restAfter: number;
}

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
