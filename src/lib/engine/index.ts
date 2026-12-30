// Public API of the engine. UI code imports from here only.

export * from './types';
export { screen } from './screening';
export {
  changeAccent,
  changeEquipment,
  changeRhythm,
  estimatedDayMinutes,
  exerciseName,
  estimatedMinutes,
  generateProgramme,
  losesCustomSessions,
  nextTemplateId,
  prescribe,
  prescribeExercises,
  refreshTemplates,
  syncProgramme,
  testOptions,
  type GenerationResult,
  type TestOption,
} from './generate';
export {
  addToSession,
  filterList,
  hiddenExercises,
  isFigure,
  keepSession,
  missingFamilies,
  resetSession,
  sessionChoices,
  templateList,
  type ChoiceGroup,
} from './compose';
export { cooldownFor, warmupFor } from './warmup';
export { removeFromDay } from './layout';
export { exerciseGuide, howTo, ladderRungs } from './catalogQueries';
export { applyResult, type ProgressOutcome } from './progress';
export { applyRetest, daysBetween, getStepName, isRetestDue, maxTests, retestMinutes, retestTests, type MaxTest, type RetestTest } from './retest';
export {
  exerciseRecords,
  newRecords,
  progressSeries,
  type ExerciseRecords,
  type NewRecord,
  type ProgressPoint,
  type RecordedSession,
  type VariantRecord,
} from './records';
export { medals, newMedals, type Medal, type MedalGroup, type MedalSource } from './medals';
export { ACCENT_LABELS, AGE_LABELS, EFFORT_CUES, EFFORT_REMINDERS, EQUIPMENT_NAMES, GOAL_PARAMS, goalsFor, goalsLabel, PROFILE_ACCENTS, rangeFor, RETEST_REST_SECONDS, SECONDARY_GOAL_LABELS, secondaryGoalsFor, SESSION_MINUTES, SPLIT_FROM_SESSIONS, UNFILLED_MINUTES, type GoalParams } from './rules';
export {
  weekSummary,
  monthCalendar,
  heldWeekDates,
  heldWeeksStreak,
  recordRhythm,
  exerciseOverview,
  exerciseStatus,
  programmeExercises,
  lastPerformance,
  weekStart,
  addDays,
  type LastPerformance,
  type PerformedSession,
  type WeekSummary,
  type MonthCalendar,
  type ExerciseStatus,
  type ExerciseOverview,
  type DatedSession,
  type SessionWithEvents,
} from './stats';
