// Core domain types shared by the catalog and the engine.
// The engine is pure: no DOM, no storage, no system clock (dates are passed in).

/** Movement family. `skill` = calisthenics figures (handstand, muscle-up...). */
export type Family = 'push' | 'pull' | 'legs' | 'core' | 'skill';

/** Equipment the user may own. Bodyweight is always available, hence not listed. */
export type Equipment = 'pullup_bar' | 'dumbbells' | 'bands';

/** Training goals offered at the bilan (D-05). `toning` = « affinage silhouette ». */
export type Goal = 'strength' | 'hypertrophy' | 'endurance' | 'skills' | 'toning';

/** How a set is measured. */
export type Metric = 'reps' | 'seconds';

/** ISO calendar date, `YYYY-MM-DD`. */
export type IsoDate = string;

// ---------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------

/** One rung (« barreau ») on a progression ladder. */
export interface Step {
  id: string;
  name: string;
  /** Short execution cue shown during the session. */
  cue: string;
  metric: Metric;
  /** Equipment needed for this rung. Missing equipment = rung skipped. */
  requires?: Equipment[];
}

/** A progression ladder (« échelle de progression »): easiest rung first. */
export interface Progression {
  id: string;
  family: Family;
  name: string;
  /** Equipment needed for the whole ladder (on top of per-step requirements). */
  requires?: Equipment[];
  /** Ladder only offered once the user reached `step` on `progression`. */
  unlockAt?: { progression: string; step: string };
  steps: Step[];
}

/** A dumbbell exercise: progresses by load instead of by rung. */
export interface LoadedExercise {
  id: string;
  family: Family;
  name: string;
  cue: string;
  requires: Equipment[];
}

// ---------------------------------------------------------------------------
// Bilan (assessment)
// ---------------------------------------------------------------------------

/** Health screening answers. `true` = the user answered "yes". */
export interface ScreeningAnswers {
  /** Chest pain at rest or during effort. */
  chestPain: boolean;
  /** Dizziness or loss of consciousness during effort. */
  dizziness: boolean;
  /** Diagnosed heart condition or a doctor advised limiting physical activity. */
  heartCondition: boolean;
  /** Surgery in the last 6 months. */
  recentSurgery: boolean;
  /** Current joint pain or injury (back, shoulder, knee, wrist...). */
  jointPainOrInjury: boolean;
  /** Pregnancy or recent childbirth. */
  pregnancyOrPostpartum: boolean;
}

export type ScreeningOutcome = 'clear' | 'caution' | 'refer';

/** Result of a max test: the hardest rung the user masters, and their max on it. */
export interface TestResult {
  progressionId: string;
  stepId: string;
  /** Max clean reps, or max hold in seconds, depending on the rung metric. */
  max: number;
}

export interface Assessment {
  date: IsoDate;
  goal: Goal;
  /** Sessions per week, 2 to 4. */
  sessionsPerWeek: number;
  /** Available time per session, in minutes. */
  sessionMinutes: 30 | 45 | 60;
  equipment: Equipment[];
  /** Heaviest dumbbell available, per hand, in kg. Required if `dumbbells` owned. */
  maxDumbbellKg?: number;
  screening: ScreeningAnswers;
  /** User confirmed a health professional cleared them for training. */
  medicalClearance: boolean;
  tests: TestResult[];
}

// ---------------------------------------------------------------------------
// Programme
// ---------------------------------------------------------------------------

/** Where the user currently stands on one exercise. Keyed by exercise id. */
export interface ExerciseState {
  /** Ladder id (kind `ladder`) or loaded exercise id (kind `loaded`). */
  exerciseId: string;
  kind: 'ladder' | 'loaded';
  /** Current rung index in the ladder (ladders only). */
  stepIndex: number;
  /** Target per set: reps or seconds depending on the current metric. */
  target: number;
  /** Current dumbbell load per hand, in kg (loaded exercises only). */
  loadKg?: number;
  /** Consecutive sessions where the target was missed. */
  misses: number;
}

export interface SessionTemplate {
  id: string;
  name: string;
  /** Exercise ids, in execution order. */
  exercises: string[];
}

export interface Programme {
  createdAt: IsoDate;
  /** Date of the last bilan or re-test. */
  lastAssessedAt: IsoDate;
  goal: Goal;
  sessionsPerWeek: number;
  sessionMinutes: 30 | 45 | 60;
  equipment: Equipment[];
  maxDumbbellKg?: number;
  /** Conservative mode, set when screening returned `caution`. */
  conservative: boolean;
  templates: SessionTemplate[];
  /** Template ids for one training week, in order. */
  weekPlan: string[];
  /** Progress state, shared by every template using the exercise. */
  states: Record<string, ExerciseState>;
}

/** What the session screen displays for one exercise. */
export interface Prescription {
  exerciseId: string;
  name: string;
  cue: string;
  metric: Metric;
  sets: number;
  target: number;
  /** Upper bound of the goal range: reaching it on every set unlocks progress. */
  rangeTop: number;
  loadKg?: number;
  restSeconds: number;
}

export type ProgressEvent =
  | 'target_up'
  | 'step_up'
  | 'load_up'
  | 'hold'
  | 'deload'
  | 'step_down'
  | 'maxed';
