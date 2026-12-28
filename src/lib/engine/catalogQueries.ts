// Read-only helpers over the catalog, aware of the user's equipment.

import { LOADED_EXERCISES, PROGRESSIONS } from '../catalog/catalog';
import { HOW_TO } from '../catalog/howto';
import type { Equipment, ExerciseGuide, ExerciseState, HowTo, LadderRung, LoadedExercise, Progression, Programme, Step } from './types';

function hasAll(owned: readonly Equipment[], required: readonly Equipment[] | undefined): boolean {
  return (required ?? []).every((item) => owned.includes(item));
}

export function getProgression(id: string): Progression {
  const progression = PROGRESSIONS.find((p) => p.id === id);
  if (!progression) throw new Error(`Unknown progression: ${id}`);
  return progression;
}

export function getLoadedExercise(id: string): LoadedExercise {
  const exercise = LOADED_EXERCISES.find((e) => e.id === id);
  if (!exercise) throw new Error(`Unknown loaded exercise: ${id}`);
  return exercise;
}

export function isLadder(id: string): boolean {
  return PROGRESSIONS.some((p) => p.id === id);
}

export function getStep(progression: Progression, index: number): Step {
  const step = progression.steps[index];
  if (!step) throw new Error(`Step ${index} out of range in ${progression.id}`);
  return step;
}

export function stepIndexOf(progression: Progression, stepId: string): number {
  const index = progression.steps.findIndex((s) => s.id === stepId);
  if (index < 0) throw new Error(`Unknown step ${stepId} in ${progression.id}`);
  return index;
}

export function isStepAvailable(step: Step, equipment: readonly Equipment[]): boolean {
  return !step.retired && hasAll(equipment, step.requires);
}

/** Is this ladder waiting on its retired rung for the user to be ready (D-66)? */
export function isWaiting(state: ExerciseState): boolean {
  return state.kind === 'ladder' && getStep(getProgression(state.exerciseId), state.stepIndex).retired === true;
}

/** The retired rung to wait on when `index` is too hard to start with or to fall back from, else `null` (D-66). */
export function waitingIndex(progression: Progression, index: number): number | null {
  if (!progression.waiting || index < stepIndexOf(progression, progression.waiting.from)) return null;
  const retired = progression.steps.findIndex((s) => s.retired);
  return retired < 0 ? null : retired;
}

/** A ladder is offered if its own equipment is owned and at least one rung is doable. */
export function isProgressionAvailable(progression: Progression, equipment: readonly Equipment[]): boolean {
  return hasAll(equipment, progression.requires) && progression.steps.some((s) => isStepAvailable(s, equipment));
}

export function isLoadedAvailable(exercise: LoadedExercise, equipment: readonly Equipment[]): boolean {
  return hasAll(equipment, exercise.requires);
}

/** Next doable rung above `index`, or `null` at the top of the ladder. Rungs needing missing equipment are skipped. */
export function nextAvailableStep(progression: Progression, index: number, equipment: readonly Equipment[]): number | null {
  for (let i = index + 1; i < progression.steps.length; i++) {
    if (isStepAvailable(getStep(progression, i), equipment)) return i;
  }
  return null;
}

/** Previous doable rung below `index`, or `null` at the bottom of the ladder. */
export function previousAvailableStep(progression: Progression, index: number, equipment: readonly Equipment[]): number | null {
  for (let i = index - 1; i >= 0; i--) {
    if (isStepAvailable(getStep(progression, i), equipment)) return i;
  }
  return null;
}

export function firstAvailableStep(progression: Progression, equipment: readonly Equipment[]): number {
  const index = progression.steps.findIndex((s) => isStepAvailable(s, equipment));
  if (index < 0) throw new Error(`No doable step in ${progression.id}`);
  return index;
}

/** « Comment faire » sheet for a rung, a dumbbell exercise or a drill (D-28). */
export function howTo(id: string): HowTo | undefined {
  return HOW_TO[id];
}

/** Names of the previous and next doable rungs around `index`, for « plus facile / plus dur ». */
export function ladderNeighbours(
  progression: Progression,
  index: number,
  equipment: readonly Equipment[],
): { easier?: string; harder?: string } {
  const below = previousAvailableStep(progression, index, equipment);
  const above = nextAvailableStep(progression, index, equipment);
  return {
    ...(below !== null ? { easier: getStep(progression, below).name } : {}),
    ...(above !== null ? { harder: getStep(progression, above).name } : {}),
  };
}

/** « Comment faire » sheet of one rung, wherever the user stands on the ladder. */
function stepGuide(progression: Progression, index: number, equipment: readonly Equipment[]): ExerciseGuide | null {
  const step = getStep(progression, index);
  const sheet = howTo(step.id);
  return sheet ? { name: step.name, cue: step.cue, howTo: sheet, ...ladderNeighbours(progression, index, equipment) } : null;
}

/**
 * Every rung of an exercise's ladder, easiest first (D-62); empty for a dumbbell exercise.
 * Rungs needing missing equipment are listed too: they are part of the ladder, and say what they need.
 */
export function ladderRungs(programme: Programme, exerciseId: string): LadderRung[] {
  const state = programme.states[exerciseId];
  if (state?.kind !== 'ladder') return [];
  const progression = getProgression(exerciseId);
  const rungs = progression.steps.map((step, index) => ({ step, index })).filter(({ step }) => !step.retired);
  return rungs.map(({ step, index }) => ({
    stepId: step.id,
    name: step.name,
    position: index < state.stepIndex ? 'passed' : index === state.stepIndex ? 'current' : 'ahead',
    missing: (step.requires ?? []).filter((item) => !programme.equipment.includes(item)),
    guide: stepGuide(progression, index, programme.equipment),
  }));
}

/** What the « Comment faire » sheet shows for an exercise of the programme, or `null` without a sheet. */
export function exerciseGuide(programme: Programme, exerciseId: string): ExerciseGuide | null {
  const state = programme.states[exerciseId];
  if (!state) return null;
  if (state.kind === 'ladder') return stepGuide(getProgression(exerciseId), state.stepIndex, programme.equipment);
  const exercise = getLoadedExercise(exerciseId);
  const sheet = howTo(exercise.id);
  return sheet ? { name: exercise.name, cue: exercise.cue, howTo: sheet } : null;
}
