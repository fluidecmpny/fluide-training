// Programme generation: from a bilan to a programme.

import { LOADED_EXERCISES, PROGRESSIONS } from '../catalog/catalog';
import {
  getLoadedExercise,
  getProgression,
  getStep,
  isLadder,
  isLoadedAvailable,
  isProgressionAvailable,
  stepIndexOf,
} from './catalogQueries';
import { defaultLadderState, defaultLoadedState, placeFromTest } from './placement';
import {
  EXERCISES_PER_SESSION,
  GOAL_PARAMS,
  MAX_SESSIONS_PER_WEEK,
  MIN_SESSIONS_PER_WEEK,
  rangeFor,
} from './rules';
import { screen } from './screening';
import type {
  Assessment,
  Equipment,
  ExerciseState,
  Family,
  Goal,
  Prescription,
  Programme,
  SessionTemplate,
} from './types';

export type GenerationResult =
  | { status: 'ok'; programme: Programme }
  /** Screening returned `refer` and the user did not confirm medical clearance. */
  | { status: 'needs_clearance' };

/** Order in which families fill the session. Figures come first when they are the goal. */
const FAMILY_ORDER: Family[] = ['push', 'pull', 'legs', 'core'];

function validate(assessment: Assessment): void {
  const { sessionsPerWeek, equipment, maxDumbbellKg } = assessment;
  if (!Number.isInteger(sessionsPerWeek) || sessionsPerWeek < MIN_SESSIONS_PER_WEEK || sessionsPerWeek > MAX_SESSIONS_PER_WEEK) {
    throw new Error(`sessionsPerWeek must be an integer between ${MIN_SESSIONS_PER_WEEK} and ${MAX_SESSIONS_PER_WEEK}`);
  }
  if (equipment.includes('dumbbells') && !(maxDumbbellKg !== undefined && maxDumbbellKg > 0)) {
    throw new Error('maxDumbbellKg is required when dumbbells are owned');
  }
}

/** One ladder per family: the first available one in catalog order (e.g. bar pull-ups before table rows). */
function mainLadders(equipment: readonly Equipment[]): string[] {
  return FAMILY_ORDER.map((family) => {
    const ladder = PROGRESSIONS.find((p) => p.family === family && isProgressionAvailable(p, equipment));
    if (!ladder) throw new Error(`No available ladder for family ${family}`);
    return ladder.id;
  });
}

function isUnlocked(progressionId: string, states: Record<string, ExerciseState>): boolean {
  const { unlockAt } = getProgression(progressionId);
  if (!unlockAt) return true;
  const gate = states[unlockAt.progression];
  if (!gate) return false;
  return gate.stepIndex >= stepIndexOf(getProgression(unlockAt.progression), unlockAt.step);
}

function skillLadders(equipment: readonly Equipment[], states: Record<string, ExerciseState>): string[] {
  return PROGRESSIONS.filter(
    (p) => p.family === 'skill' && isProgressionAvailable(p, equipment) && isUnlocked(p.id, states),
  ).map((p) => p.id);
}

function loadedExercises(equipment: readonly Equipment[]): string[] {
  return LOADED_EXERCISES.filter((e) => isLoadedAvailable(e, equipment)).map((e) => e.id);
}

/**
 * Ordered candidate list, truncated to what fits the available time.
 * - skills goal: [first figure, main ladders, other figures, dumbbells]
 * - other goals: [main ladders, dumbbells]
 */
function selectExercises(
  goal: Goal,
  equipment: readonly Equipment[],
  states: Record<string, ExerciseState>,
  limit: number,
): string[] {
  const main = mainLadders(equipment);
  const loaded = loadedExercises(equipment);
  let ordered: string[];
  if (goal === 'skills') {
    const [firstSkill, ...otherSkills] = skillLadders(equipment, states);
    ordered = [...(firstSkill ? [firstSkill] : []), ...main, ...otherSkills, ...loaded];
  } else {
    ordered = [...main, ...loaded];
  }
  return ordered.slice(0, limit);
}

/**
 * v1: one full-body template for every frequency (2 to 4 sessions a week).
 * TODO: alternate A/B templates when more exercises are available than slots,
 * so that dumbbell work is not always cut on short sessions.
 */
function buildTemplates(exercises: string[]): SessionTemplate[] {
  return [{ id: 'A', name: 'Séance complète', exercises }];
}

function initialState(id: string, assessment: Assessment, conservative: boolean): ExerciseState {
  const { goal, equipment, maxDumbbellKg } = assessment;
  if (!isLadder(id)) return defaultLoadedState(id, goal, maxDumbbellKg ?? 0);
  const test = assessment.tests.find((t) => t.progressionId === id);
  if (test) return placeFromTest(test, { goal, equipment, conservative });
  return defaultLadderState(id, goal, equipment);
}

/** Every exercise that could appear for this equipment, whether or not it fits the session today. */
function allCandidates(equipment: readonly Equipment[]): string[] {
  const skills = PROGRESSIONS.filter((p) => p.family === 'skill' && isProgressionAvailable(p, equipment)).map((p) => p.id);
  return [...mainLadders(equipment), ...skills, ...loadedExercises(equipment)];
}

export function generateProgramme(assessment: Assessment): GenerationResult {
  validate(assessment);
  const outcome = screen(assessment.screening);
  if (outcome === 'refer' && !assessment.medicalClearance) return { status: 'needs_clearance' };
  const conservative = outcome === 'caution';

  // States are created for every candidate, so that an exercise entering the session
  // later (e.g. muscle-up once unlocked) already has a starting point.
  const states: Record<string, ExerciseState> = {};
  for (const id of allCandidates(assessment.equipment)) {
    states[id] = initialState(id, assessment, conservative);
  }

  const limit = EXERCISES_PER_SESSION[assessment.sessionMinutes];
  const exercises = selectExercises(assessment.goal, assessment.equipment, states, limit);
  const templates = buildTemplates(exercises);

  return {
    status: 'ok',
    programme: {
      createdAt: assessment.date,
      lastAssessedAt: assessment.date,
      goal: assessment.goal,
      sessionsPerWeek: assessment.sessionsPerWeek,
      sessionMinutes: assessment.sessionMinutes,
      equipment: [...assessment.equipment],
      ...(assessment.maxDumbbellKg !== undefined ? { maxDumbbellKg: assessment.maxDumbbellKg } : {}),
      conservative,
      templates,
      weekPlan: Array.from({ length: assessment.sessionsPerWeek }, () => templates[0]!.id),
      states,
    },
  };
}

/** Recomputes the session content, e.g. after a rung unlocked a new ladder. */
export function refreshTemplates(programme: Programme): Programme {
  const limit = EXERCISES_PER_SESSION[programme.sessionMinutes];
  const exercises = selectExercises(programme.goal, programme.equipment, programme.states, limit);
  return { ...programme, templates: buildTemplates(exercises) };
}

/** What the session screen shows for a template. */
export function prescribe(programme: Programme, templateId: string): Prescription[] {
  const template = programme.templates.find((t) => t.id === templateId);
  if (!template) throw new Error(`Unknown template: ${templateId}`);
  const params = GOAL_PARAMS[programme.goal];

  return template.exercises.map((id) => {
    const state = programme.states[id];
    if (!state) throw new Error(`Missing state for ${id}`);
    if (state.kind === 'ladder') {
      const progression = getProgression(id);
      const step = getStep(progression, state.stepIndex);
      return {
        exerciseId: id,
        name: step.name,
        cue: step.cue,
        metric: step.metric,
        sets: params.sets,
        target: state.target,
        rangeTop: rangeFor(programme.goal, progression.family, step.metric)[1],
        restSeconds: params.restSeconds,
      };
    }
    const exercise = getLoadedExercise(id);
    return {
      exerciseId: id,
      name: exercise.name,
      cue: exercise.cue,
      metric: 'reps' as const,
      sets: params.sets,
      target: state.target,
      rangeTop: rangeFor(programme.goal, exercise.family, 'reps')[1],
      ...(state.loadKg !== undefined ? { loadKg: state.loadKg } : {}),
      restSeconds: params.restSeconds,
    };
  });
}

export interface TestOption {
  progressionId: string;
  name: string;
  /** Rungs the user can pick from (doable with their equipment), easiest first. */
  steps: { id: string; name: string; metric: Prescription['metric'] }[];
}

/** Ladders to test at the bilan: one per main family, plus figures for the skills goal. */
export function testOptions(goal: Goal, equipment: readonly Equipment[]): TestOption[] {
  const ids = [...mainLadders(equipment)];
  if (goal === 'skills') {
    ids.push(...PROGRESSIONS.filter((p) => p.family === 'skill' && !p.unlockAt && isProgressionAvailable(p, equipment)).map((p) => p.id));
  }
  return ids.map((id) => {
    const p = getProgression(id);
    return {
      progressionId: id,
      name: p.name,
      steps: p.steps
        .filter((s) => (s.requires ?? []).every((e) => equipment.includes(e)))
        .map((s) => ({ id: s.id, name: s.name, metric: s.metric })),
    };
  });
}
