// Public API of the engine. UI code imports from here only.

export * from './types';
export { screen } from './screening';
export { generateProgramme, prescribe, refreshTemplates, testOptions, type GenerationResult, type TestOption } from './generate';
export { applyResult, type ProgressOutcome } from './progress';
export { applyRetest, isRetestDue, daysBetween } from './retest';
export { GOAL_PARAMS, rangeFor, type GoalParams } from './rules';
