// Public API of the engine. UI code imports from here only.

export * from './types';
export { screen } from './screening';
export { generateProgramme, prescribe, refreshTemplates, type GenerationResult } from './generate';
export { applyResult, type ProgressOutcome } from './progress';
export { applyRetest, isRetestDue, daysBetween } from './retest';
export { GOAL_PARAMS, rangeFor } from './rules';
