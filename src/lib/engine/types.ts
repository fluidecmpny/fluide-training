// Core domain types shared by the catalog and the engine.
// The engine is pure: no DOM, no storage, no system clock (dates are passed in).

/** Movement family. `skill` = calisthenics figures (handstand, muscle-up...). */
export type Family = 'push' | 'pull' | 'legs' | 'core' | 'skill';

/**
 * Equipment the user may own. Bodyweight is always available, hence not listed.
 * The last six are optional accessories added in lot 2 (D-29): widening this list needs no
 * schema version, stored data stays valid as it is.
 */
export type Equipment =
  | 'pullup_bar'
  | 'dumbbells'
  | 'bands'
  | 'kettlebell'
  | 'swiss_ball'
  | 'ab_wheel'
  | 'rings'
  | 'jump_rope'
  | 'rower';

/** Training goals offered at the bilan (D-05). `toning` = « affinage silhouette ». */
export type Goal = 'strength' | 'hypertrophy' | 'endurance' | 'skills' | 'toning';

/**
 * Optional second goal (D-20, D-25). Only goals that add their own block without changing
 * any exercise's range: figures first (`skills`), accessories as a closing circuit (`toning`).
 */
export type SecondaryGoal = 'skills' | 'toning';

/** Age bracket asked at the bilan (D-55): under 18, 18 to 64, 65 and over. Absent = never asked, treated as an adult. */
export type AgeBracket = 'minor' | 'adult' | 'senior';

/** Area the user wants more of (D-56). Absent = balanced. */
export type Accent = 'upper' | 'legs' | 'core';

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
  /** Reps or seconds are counted per side (per leg, per arm): the set takes twice as long. */
  perSide?: boolean;
  /** Equipment needed for this rung. Missing equipment = rung skipped. */
  requires?: Equipment[];
  /** No longer offered (D-66). It keeps its place because the user's level is stored as an index (D-19). */
  retired?: boolean;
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
  /**
   * Too hard for a beginner from the rung `from` on (D-66). Until the user gets there, their state
   * waits on the retired rung, and the first doable of `standIns` takes the ladder's place in the
   * sessions. A max test, or the top of one of `opensAfter`, starts the ladder.
   */
  waiting?: { from: string; standIns: string[]; opensAfter: string[] };
  /** Whoever reached `step` on `progression` starts this ladder at `at`, not at the bottom (D-66). */
  startsAt?: { progression: string; step: string; at: string };
  steps: Step[];
}

/** A dumbbell exercise: progresses by load instead of by rung. */
export interface LoadedExercise {
  id: string;
  family: Family;
  name: string;
  cue: string;
  requires: Equipment[];
  /** Reps counted per side (per leg, per arm). */
  perSide?: boolean;
}

/**
 * « Comment faire » sheet for a rung, a dumbbell exercise or a drill (D-28).
 * Catalog data, looked up by id at display time: never stored.
 */
export interface HowTo {
  /** Starting position and set-up. */
  setup: string;
  /** The movement, in order. */
  steps: string[];
  breathing?: string;
  /** Frequent mistakes to avoid. */
  mistakes: string[];
  /** Only where there is a real risk. */
  safety?: string;
}

/** Everything the « Comment faire » sheet shows for one exercise of a programme. */
export interface ExerciseGuide {
  name: string;
  cue: string;
  howTo: HowTo;
  /** Name of the previous / next doable rung (ladders only). */
  easier?: string;
  harder?: string;
}

/** One rung of a ladder as shown in the progress sheet (D-62): for reading only. */
export interface LadderRung {
  stepId: string;
  name: string;
  /** Against the user's current rung. `passed` includes the rungs the bilan skipped. */
  position: 'passed' | 'current' | 'ahead';
  /** Equipment this rung needs and the user does not have: skipped by the progression. */
  missing: Equipment[];
  guide: ExerciseGuide | null;
}

/** Role of an exercise in a session (D-18). Order of execution: skill, main, accessory. */
export type Block = 'skill' | 'main' | 'accessory';

/** One slot of a session blueprint: the first available, unlocked, unused choice fills it. */
export interface BlueprintSlot {
  block: Block;
  /** Ladder or dumbbell exercise ids, by preference. */
  choices: string[];
  /** Accessory that enters only if no other exercise loses a set to it (D-49). */
  onlyIfRoom?: boolean;
  /** Accessory served before the others when time is short; the order of execution does not change (D-66). */
  servedFirst?: boolean;
  /** Choices used instead when this equipment is not owned (D-66). */
  without?: { equipment: Equipment; choices: string[] };
}

/** Recipe for one session template (A, B...), as data (D-18). */
export interface SessionBlueprint {
  id: string;
  name: string;
  slots: BlueprintSlot[];
}

/** A warm-up or cool-down drill: not tracked, not progressed. */
export interface Drill {
  id: string;
  name: string;
  /** What to do, including the dose (e.g. « 10 par côté », « 1 min »). */
  cue: string;
  /** `general` drills are always included; the others when the session trains that area. */
  area: 'general' | 'upper' | 'lower' | 'wrists';
  /** Equipment needed (D-29). Missing equipment = drill skipped. */
  requires?: Equipment[];
  /** Id of the bodyweight drill this one takes the place of when the equipment is owned (D-29). */
  replaces?: string;
  /** Only shown to this age bracket (D-55). */
  onlyFor?: AgeBracket;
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
  /** Added in v11 (D-66): the user only chose a rung, `max` means nothing. */
  noMax?: true;
}

// ---------------------------------------------------------------------------
// Re-test (D-44 to D-46)
// ---------------------------------------------------------------------------

/** Where an exercise stands: its rung and its target per set. */
export interface RetestLevel {
  stepId: string;
  target: number;
}

/** One max test done at a re-test, and what it changed. */
export interface RetestResult {
  progressionId: string;
  /** Rung tested, with its name and metric as they were that day. */
  stepId: string;
  name: string;
  metric: Metric;
  max: number;
  before: RetestLevel;
  after: RetestLevel;
}

/** A finished re-test, kept apart from the session history (D-46). */
export interface RetestRecord {
  date: IsoDate;
  results: RetestResult[];
}

/** Announced session durations. 75 min added in v9 (D-47). */
export type SessionMinutes = 30 | 45 | 60 | 75;

/**
 * Added in v9 (D-47): the weekly goal chosen on a date. Kept apart from the programme, which a new
 * bilan replaces: past weeks are judged on the goal they had.
 */
export interface RhythmChange {
  from: IsoDate;
  sessionsPerWeek: number;
}

export interface Assessment {
  date: IsoDate;
  /** Main goal (D-20). */
  goal: Goal;
  /** Optional second goal, never equal to the main one (D-25). */
  secondaryGoal?: SecondaryGoal;
  /** Added in v10 (D-55). A minor's assessment only exists once supervision was confirmed on screen. */
  ageBracket?: AgeBracket;
  /** Added in v10 (D-56). */
  accent?: Accent;
  /** Sessions per week, 2 to 6 (D-47). */
  sessionsPerWeek: number;
  /** Available time per session, in minutes. */
  sessionMinutes: SessionMinutes;
  equipment: Equipment[];
  /** Heaviest dumbbell available, per hand, in kg. Required if `dumbbells` owned. */
  maxDumbbellKg?: number;
  screening: ScreeningAnswers;
  /** User confirmed a health professional cleared them for training. */
  medicalClearance: boolean;
  /** For a minor, only the rung counts: there is no max test (D-55). */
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
  /** Added in v6 (D-42): number of main exercises, when it is not the usual three. */
  mainCount?: number;
}

/**
 * An ordered list of exercises and how many of them are main ones (D-41): figures first, then
 * the main exercises, then the accessories. The engine derives sets, rests and supersets from it.
 */
export interface SessionList {
  exercises: string[];
  /** The first `mainCount` exercises that are not figures form the main block. */
  mainCount: number;
}

export interface Programme {
  createdAt: IsoDate;
  /** Date of the last bilan or re-test. */
  lastAssessedAt: IsoDate;
  /** Main goal (D-20). */
  goal: Goal;
  /** Optional second goal, never equal to the main one (D-25). */
  secondaryGoal?: SecondaryGoal;
  /** Added in v10 (D-55). */
  ageBracket?: AgeBracket;
  /** Added in v10 (D-56). */
  accent?: Accent;
  sessionsPerWeek: number;
  sessionMinutes: SessionMinutes;
  equipment: Equipment[];
  maxDumbbellKg?: number;
  /** Conservative mode, set when screening returned `caution`, or from 65 (D-55). */
  conservative: boolean;
  /** What is trained today: rebuilt from the recipes, or from `customSessions`, whenever progress or equipment change. */
  templates: SessionTemplate[];
  /**
   * Added in v6 (D-42): sessions kept by the user (D-41), by template id, as they composed them.
   * Kept whole: an exercise not doable today is only left out of `templates`, and comes back.
   */
  customSessions?: Record<string, SessionList>;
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
  /** Rest after each set of this exercise, in seconds. */
  restSeconds: number;
  block: Block;
  /** Exercises sharing a group are alternated set by set (superset, D-18). */
  group: number;
  /** Done in the circuit (round by round) rather than in straight sets (D-25). */
  circuit: boolean;
  perSide?: boolean;
}

/** One set in the order of execution. */
export interface QueueSlot {
  /** Index in the prescription list. */
  exerciseIndex: number;
  /** 0-based set (or round, for a circuit) number. */
  setIndex: number;
  /** Rest after this set, in seconds (0 = none, e.g. last set of the session). */
  restAfter: number;
}

export type ProgressEvent =
  | 'target_up'
  | 'step_up'
  | 'load_up'
  | 'hold'
  | 'deload'
  | 'step_down'
  | 'maxed';
