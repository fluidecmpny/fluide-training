// Programme generation: from a bilan to a programme.

import { LOADED_EXERCISES, PROGRESSIONS } from '../catalog/catalog';
import { SESSION_BLUEPRINTS, SPLIT_BLUEPRINTS } from '../catalog/sessions';
import {
  getLoadedExercise,
  getProgression,
  getStep,
  isLadder,
  isLoadedAvailable,
  isProgressionAvailable,
  isStepAvailable,
  isWaiting,
  stepIndexOf,
} from './catalogQueries';
import { baseLayout, budgetSeconds, estimateSeconds, layoutSession, MAIN_EXERCISES, type LayoutContext } from './layout';
import { defaultLadderState, defaultLoadedState, fitLadderToEquipment, placeFromTest, placeOnRung } from './placement';
import { ACCENT_FAMILIES, goalsFor, MAX_SESSIONS_PER_WEEK, MIN_SESSIONS_PER_WEEK, rangeFor, SPLIT_FROM_SESSIONS } from './rules';
import { screen } from './screening';
import type {
  Accent,
  Assessment,
  BlueprintSlot,
  Equipment,
  ExerciseState,
  Family,
  Goal,
  Prescription,
  Programme,
  SecondaryGoal,
  SessionBlueprint,
  SessionList,
  SessionMinutes,
  SessionTemplate,
} from './types';

export type GenerationResult =
  | { status: 'ok'; programme: Programme }
  /** Screening returned `refer` and the user did not confirm medical clearance. */
  | { status: 'needs_clearance' };

/** Order in which families fill the session. Figures come first when they are the goal. */
const FAMILY_ORDER: Family[] = ['push', 'pull', 'legs', 'core'];

function validateSessionsPerWeek(sessionsPerWeek: number): void {
  if (!Number.isInteger(sessionsPerWeek) || sessionsPerWeek < MIN_SESSIONS_PER_WEEK || sessionsPerWeek > MAX_SESSIONS_PER_WEEK) {
    throw new Error(`sessionsPerWeek must be an integer between ${MIN_SESSIONS_PER_WEEK} and ${MAX_SESSIONS_PER_WEEK}`);
  }
}

function validate(assessment: Assessment): void {
  const { equipment, maxDumbbellKg } = assessment;
  validateSessionsPerWeek(assessment.sessionsPerWeek);
  if (assessment.secondaryGoal !== undefined && (assessment.secondaryGoal as string) === assessment.goal) {
    throw new Error('secondaryGoal must differ from goal');
  }
  if (equipment.includes('dumbbells') && !(maxDumbbellKg !== undefined && maxDumbbellKg > 0)) {
    throw new Error('maxDumbbellKg is required when dumbbells are owned');
  }
  if (!goalsFor(assessment.ageBracket).includes(assessment.goal)) throw new Error('This goal is not offered to this age bracket');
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

function isAvailable(id: string, equipment: readonly Equipment[]): boolean {
  return isLadder(id) ? isProgressionAvailable(getProgression(id), equipment) : isLoadedAvailable(getLoadedExercise(id), equipment);
}

function loadedExercises(equipment: readonly Equipment[]): string[] {
  return LOADED_EXERCISES.filter((e) => isLoadedAvailable(e, equipment)).map((e) => e.id);
}

type SelectionContext = LayoutContext & Pick<Programme, 'equipment' | 'customSessions' | 'sessionsPerWeek'>;

/** Figures are trained when « Callisthénie » is the main goal or the second one (D-25). */
function trainsFigures(goals: Pick<Programme, 'goal' | 'secondaryGoal'>): boolean {
  return goals.goal === 'skills' || goals.secondaryGoal === 'skills';
}

/** Can this exercise be done with the programme's equipment and progress (available, unlocked, with a state)? */
export function isPickable(ctx: SelectionContext, id: string): boolean {
  const state = ctx.states[id];
  if (!state || isWaiting(state)) return false;
  return isAvailable(id, ctx.equipment) && (!isLadder(id) || isUnlocked(id, ctx.states));
}

/** The exercise itself, or the one that takes its place while its ladder is waiting (D-66). */
export function standInFor(ctx: SelectionContext, id: string): string {
  const state = ctx.states[id];
  if (!state || !isWaiting(state)) return id;
  return getProgression(id).waiting?.standIns.find((other) => isPickable(ctx, other)) ?? id;
}

function choicesOf(slot: BlueprintSlot, equipment: readonly Equipment[]): readonly string[] {
  return slot.without && !equipment.includes(slot.without.equipment) ? slot.without.choices : slot.choices;
}

/**
 * Fills a blueprint (D-18): each slot takes its first available, unlocked, unused choice.
 * Skill slots only when figures are a goal, main or second (D-25). Skill and main slots are always filled; an
 * accessory enters only if the session still fits the announced duration with it, and an
 * `onlyIfRoom` one only if the others also keep all their sets (D-49).
 *
 * `order` = slot indices, by priority: it decides WHICH exercises enter when time is short, never
 * the order they are done in, which stays the recipe's (supersets are made from it).
 * With an accent (D-56), an accessory outside the area and not `reserved` enters only if the area
 * keeps all its sets. Returns the exercise picked for each slot filled.
 */
function fillSlots(
  ctx: SelectionContext,
  blueprint: SessionBlueprint,
  order: readonly number[],
  reserved?: ReadonlySet<number>,
): Map<number, string> {
  let filled = new Map<number, string>();
  for (const index of order) {
    const slot = blueprint.slots[index]!;
    if (slot.block === 'skill' && !trainsFigures(ctx)) continue;
    const chosen = [...filled.values()];
    const pick = choicesOf(slot, ctx.equipment)
      .map((id) => standInFor(ctx, id))
      .find((id) => !chosen.includes(id) && isPickable(ctx, id));
    if (!pick) continue;
    const next = new Map([...filled, [index, pick] as const].sort(([a], [b]) => a - b));
    const longer = [...next.values()];
    const fits = () => estimateSeconds(ctx, baseLayout(ctx, longer)) <= budgetSeconds(ctx);
    const room = () => !slot.onlyIfRoom || leavesSetsAlone(ctx, chosen, longer);
    const sparesAccent = () => !reserved || reserved.has(index) || accentSets(ctx, longer) >= accentSets(ctx, chosen);
    if (slot.block !== 'accessory' || (fits() && room() && sparesAccent())) filled = next;
  }
  return filled;
}

/** Would the exercises already chosen keep the same number of sets in the longer list? */
function leavesSetsAlone(ctx: SelectionContext, chosen: readonly string[], longer: readonly string[]): boolean {
  const after = new Map(layoutSession(ctx, longer).map((e) => [e.exerciseId, e.sets]));
  return layoutSession(ctx, chosen).every((e) => after.get(e.exerciseId)! >= e.sets);
}

export function familyOf(id: string): Family {
  return isLadder(id) ? getProgression(id).family : getLoadedExercise(id).family;
}

/** Sets this list gives to the accented area (D-56). */
function accentSets(ctx: SelectionContext, ids: readonly string[]): number {
  const { accent } = ctx;
  if (accent === undefined) return 0;
  return layoutSession(ctx, ids).reduce((sum, e) => sum + (ACCENT_FAMILIES[accent].includes(familyOf(e.exerciseId)) ? e.sets : 0), 0);
}

/**
 * The recipe's exercises for this programme. With an accent (D-56), slots are served in this order:
 * figures and main exercises; one exercise for each family the balanced session has only as an
 * accessory, so that none disappears; the accented area; the rest. Inside the last two, `onlyIfRoom`
 * slots stay last. Filling the time differently can leave fewer extra sets to the area: the
 * balanced list is kept unless the other one really trains the area more.
 */
function selectExercises(ctx: SelectionContext, blueprint: SessionBlueprint): string[] {
  const { slots } = blueprint;
  const { accent, ...withoutAccent } = ctx;
  const served = (index: number): number => (slots[index]!.block !== 'accessory' ? 0 : slots[index]!.servedFirst ? 1 : 2);
  // Really without the accent: it also moves the extra sets, hence which `onlyIfRoom` slots enter.
  const balanced = fillSlots(withoutAccent, blueprint, slots.map((_, i) => i).sort((a, b) => served(a) - served(b) || a - b));
  if (accent === undefined) return [...balanced.values()];

  const covered = new Set<Family>();
  const reserved = new Set<number>();
  for (const [index, id] of balanced) {
    if (slots[index]!.block === 'accessory' && !covered.has(familyOf(id))) reserved.add(index);
    covered.add(familyOf(id));
  }
  const priority = (index: number): number => {
    const slot = slots[index]!;
    if (slot.block !== 'accessory') return 0;
    if (reserved.has(index)) return 1;
    const accented = choicesOf(slot, ctx.equipment).some((id) => ACCENT_FAMILIES[accent].includes(familyOf(id)));
    return (accented ? 2 : 4) + (slot.onlyIfRoom ? 1 : 0);
  };
  const order = slots.map((_, i) => i).sort((a, b) => priority(a) - priority(b) || a - b);
  const usual = [...balanced.values()];
  const shifted = [...fillSlots(ctx, blueprint, order, reserved).values()];
  return accentSets(ctx, shifted) > accentSets(ctx, usual) ? shifted : usual;
}

export function isFigure(id: string): boolean {
  return isLadder(id) && getProgression(id).family === 'skill';
}

/**
 * The part of a list the predicate keeps, roles included: a main exercise left out takes its
 * main place with it, so that no accessory is promoted by position (D-41).
 */
export function filterList(list: SessionList, keep: (id: string, index: number) => boolean): SessionList {
  let nonFigures = 0;
  let mainCount = 0;
  const exercises = list.exercises.filter((id, index) => {
    const main = !isFigure(id) && nonFigures++ < list.mainCount;
    const kept = keep(id, index);
    if (main && kept) mainCount++;
    return kept;
  });
  return { exercises, mainCount };
}

/** `mainCount` is only written when it is not the usual one (D-42). */
function toTemplate(bp: SessionBlueprint, { exercises, mainCount }: SessionList): SessionTemplate {
  return { id: bp.id, name: bp.name, exercises, ...(mainCount !== MAIN_EXERCISES ? { mainCount } : {}) };
}

/** Upper / lower cycle rather than A/B (D-47)? */
function isSplit(sessionsPerWeek: number): boolean {
  return sessionsPerWeek >= SPLIT_FROM_SESSIONS;
}

/**
 * One template per blueprint: A and B, or the upper / lower cycle for 5 or 6 sessions a week
 * (D-47). The user's own session when they kept one (D-41), limited to what is doable today;
 * the recipe otherwise, or when nothing of theirs is doable any more.
 */
function buildTemplates(ctx: SelectionContext): SessionTemplate[] {
  const blueprints = isSplit(ctx.sessionsPerWeek) ? SPLIT_BLUEPRINTS : SESSION_BLUEPRINTS;
  return blueprints.map((bp) => {
    const custom = ctx.customSessions?.[bp.id];
    if (custom) {
      const today = custom.exercises.map((id) => standInFor(ctx, id));
      const doable = filterList({ ...custom, exercises: today }, (id, i) => isPickable(ctx, id) && today.indexOf(id) === i);
      if (doable.exercises.length > 0) return toTemplate(bp, doable);
    }
    return { id: bp.id, name: bp.name, exercises: selectExercises(ctx, bp) };
  });
}

/** Templates follow one another through the week: A, B, A... or Haut 1, Bas 1, Haut 2, Bas 2, Haut 1... */
function buildWeekPlan(templates: readonly SessionTemplate[], sessionsPerWeek: number): string[] {
  return Array.from({ length: sessionsPerWeek }, (_, i) => templates[i % templates.length]!.id);
}

/**
 * Template of the next session: the one after the last session done, across week boundaries.
 * Follows the last session rather than counting sessions, so that choosing B on a day meant for
 * A (D-31) does not shift the alternation. Same result as counting for anyone who never chose.
 * Unknown or missing last template (no history, legacy id): the first template.
 */
export function nextTemplateId(programme: Programme, lastTemplateId: string | undefined): string {
  const { templates } = programme;
  if (templates.length === 0) throw new Error('Programme has no template');
  const last = templates.findIndex((t) => t.id === lastTemplateId);
  return templates[(last + 1) % templates.length]!.id;
}

/** Untested ladder: its usual start, or further up for whoever is already past the bottom (D-66). */
function untestedState(id: string, goal: Goal, equipment: readonly Equipment[], states: Record<string, ExerciseState>): ExerciseState {
  const state = defaultLadderState(id, goal, equipment);
  const progression = getProgression(id);
  const { startsAt } = progression;
  const level = startsAt && states[startsAt.progression];
  if (!startsAt || !level || level.stepIndex < stepIndexOf(getProgression(startsAt.progression), startsAt.step)) return state;
  const index = stepIndexOf(progression, startsAt.at);
  return { ...state, stepIndex: index, target: rangeFor(goal, progression.family, getStep(progression, index).metric)[0] };
}

function initialState(
  id: string,
  assessment: Assessment,
  conservative: boolean,
  states: Record<string, ExerciseState>,
): ExerciseState {
  const { goal, equipment, maxDumbbellKg, ageBracket } = assessment;
  if (!isLadder(id)) return defaultLoadedState(id, goal, maxDumbbellKg ?? 0);
  const test = assessment.tests.find((t) => t.progressionId === id);
  // No max under 18 (D-55), nor for a ladder only asked about (D-66): the rung chosen, at the bottom of its range.
  if (test) return (ageBracket === 'minor' || test.noMax ? placeOnRung : placeFromTest)(test, { goal, equipment, conservative });
  return untestedState(id, goal, equipment, states);
}

/** Every exercise that could appear for this equipment, whether or not it fits the session today. */
function allCandidates(equipment: readonly Equipment[]): string[] {
  const ladders = PROGRESSIONS.filter((p) => isProgressionAvailable(p, equipment)).map((p) => p.id);
  return [...ladders, ...loadedExercises(equipment)];
}

export function generateProgramme(assessment: Assessment): GenerationResult {
  validate(assessment);
  const outcome = screen(assessment.screening);
  if (outcome === 'refer' && !assessment.medicalClearance) return { status: 'needs_clearance' };
  const conservative = outcome === 'caution' || assessment.ageBracket === 'senior';
  const { ageBracket, accent } = assessment;

  // States are created for every candidate, so that an exercise entering the session
  // later (e.g. muscle-up once unlocked) already has a starting point.
  const states: Record<string, ExerciseState> = {};
  for (const id of allCandidates(assessment.equipment)) {
    states[id] = initialState(id, assessment, conservative, states);
  }

  const templates = buildTemplates({
    goal: assessment.goal,
    ...(assessment.secondaryGoal ? { secondaryGoal: assessment.secondaryGoal } : {}),
    ...(accent ? { accent } : {}),
    ...(ageBracket ? { ageBracket } : {}),
    sessionsPerWeek: assessment.sessionsPerWeek,
    sessionMinutes: assessment.sessionMinutes,
    equipment: assessment.equipment,
    states,
  });

  return {
    status: 'ok',
    programme: {
      createdAt: assessment.date,
      lastAssessedAt: assessment.date,
      goal: assessment.goal,
      ...(assessment.secondaryGoal ? { secondaryGoal: assessment.secondaryGoal } : {}),
      ...(ageBracket ? { ageBracket } : {}),
      ...(accent ? { accent } : {}),
      sessionsPerWeek: assessment.sessionsPerWeek,
      sessionMinutes: assessment.sessionMinutes,
      equipment: [...assessment.equipment],
      ...(assessment.maxDumbbellKg !== undefined ? { maxDumbbellKg: assessment.maxDumbbellKg } : {}),
      conservative,
      templates,
      weekPlan: buildWeekPlan(templates, assessment.sessionsPerWeek),
      states,
    },
  };
}

/** Recomputes the session content, e.g. after a rung unlocked a new ladder. */
export function refreshTemplates(programme: Programme): Programme {
  return { ...programme, templates: buildTemplates(programme) };
}

/**
 * Brings a programme made by an earlier version of the engine up to date, without changing
 * the stored shape: states for exercises added to the catalog since (their starting rung, or the
 * default load), levels off the retired rungs (D-66), templates rebuilt (A/B), week plan alternated. Progress already made is kept.
 * Must not run during a session: the session queue is indexed on the templates.
 */
export function syncProgramme(programme: Programme): Programme {
  const states = { ...programme.states };
  for (const id of allCandidates(programme.equipment)) {
    const known = states[id];
    // A waiting ladder is looked at again: elastics bought since let it start (D-66).
    if (known && !isWaiting(known)) continue;
    states[id] = isLadder(id)
      ? untestedState(id, programme.goal, programme.equipment, states)
      : defaultLoadedState(id, programme.goal, programme.maxDumbbellKg ?? 0);
  }
  const templates = buildTemplates({ ...programme, states });
  return { ...programme, states, templates, weekPlan: buildWeekPlan(templates, programme.sessionsPerWeek) };
}

/**
 * Changes the equipment of a programme without a new bilan (D-29). Rules:
 * - a ladder whose current rung needs removed equipment goes one doable rung down (fitLadderToEquipment);
 * - a ladder or dumbbell exercise no longer doable leaves the sessions, its state is KEPT;
 * - a dumbbell load above the new heaviest dumbbell is brought down to it;
 * - then syncProgramme: states for what became doable, templates rebuilt.
 * Must not run during a session, like syncProgramme.
 */
export function changeEquipment(programme: Programme, equipment: readonly Equipment[], maxDumbbellKg?: number): Programme {
  const owned = [...new Set(equipment)];
  const heaviest = owned.includes('dumbbells') ? maxDumbbellKg : undefined;
  if (owned.includes('dumbbells') && !(heaviest !== undefined && heaviest > 0)) {
    throw new Error('maxDumbbellKg is required when dumbbells are owned');
  }
  const states: Record<string, ExerciseState> = {};
  for (const [id, state] of Object.entries(programme.states)) {
    if (state.kind === 'ladder') {
      states[id] = isProgressionAvailable(getProgression(id), owned) ? fitLadderToEquipment(state, programme.goal, owned) : state;
    } else {
      states[id] =
        heaviest !== undefined && state.loadKg !== undefined && state.loadKg > heaviest ? { ...state, loadKg: heaviest } : state;
    }
  }
  const { maxDumbbellKg: _previous, ...rest } = programme;
  return syncProgramme({ ...rest, equipment: owned, ...(heaviest !== undefined ? { maxDumbbellKg: heaviest } : {}), states });
}

/** Would this rhythm drop sessions the user composed (D-51)? */
export function losesCustomSessions(programme: Programme, sessionsPerWeek: number): boolean {
  return programme.customSessions !== undefined && isSplit(programme.sessionsPerWeek) !== isSplit(sessionsPerWeek);
}

/**
 * Changes the weekly rhythm and the announced duration without a new bilan (D-47). Progress is
 * kept. Composed sessions are kept too, except between A/B and the upper / lower cycle: the
 * sessions they stood for no longer exist (D-51). Must not run during a session, like syncProgramme.
 */
export function changeRhythm(programme: Programme, sessionsPerWeek: number, sessionMinutes: SessionMinutes): Programme {
  validateSessionsPerWeek(sessionsPerWeek);
  const { customSessions, ...rest } = programme;
  const kept = customSessions && !losesCustomSessions(programme, sessionsPerWeek) ? { customSessions } : {};
  return syncProgramme({ ...rest, ...kept, sessionsPerWeek, sessionMinutes });
}

/**
 * Changes the accent without a new bilan (D-56); undefined = balanced. Progress is kept, and so are
 * the exercises of composed sessions. Must not run during a session, like syncProgramme.
 */
export function changeAccent(programme: Programme, accent: Accent | undefined): Programme {
  const { accent: _previous, ...rest } = programme;
  return syncProgramme({ ...rest, ...(accent ? { accent } : {}) });
}

/** What the session screen shows for a template: exercises in order, with sets, rest and superset group. */
export function prescribe(programme: Programme, templateId: string): Prescription[] {
  const template = programme.templates.find((t) => t.id === templateId);
  if (!template) throw new Error(`Unknown template: ${templateId}`);
  return prescribeExercises(programme, template.exercises, template.mainCount);
}

/**
 * Same as `prescribe`, for an explicit list of exercises: today's session once edited (D-31, D-41).
 */
export function prescribeExercises(programme: Programme, exerciseIds: readonly string[], mainCount?: number): Prescription[] {
  return layoutSession(programme, exerciseIds, mainCount).map((laid) => {
    const id = laid.exerciseId;
    const state = programme.states[id]!;
    const common = {
      exerciseId: id,
      sets: laid.sets,
      restSeconds: laid.restSeconds,
      block: laid.block,
      group: laid.group,
      circuit: laid.circuit,
    };
    if (state.kind === 'ladder') {
      const progression = getProgression(id);
      const step = getStep(progression, state.stepIndex);
      return {
        ...common,
        name: step.name,
        cue: step.cue,
        metric: step.metric,
        target: state.target,
        rangeTop: rangeFor(programme.goal, progression.family, step.metric)[1],
        ...(step.perSide ? { perSide: true } : {}),
      };
    }
    const exercise = getLoadedExercise(id);
    return {
      ...common,
      name: exercise.name,
      cue: exercise.cue,
      metric: 'reps' as const,
      target: state.target,
      rangeTop: rangeFor(programme.goal, exercise.family, 'reps')[1],
      ...(state.loadKg !== undefined ? { loadKg: state.loadKg } : {}),
      ...(exercise.perSide ? { perSide: true } : {}),
    };
  });
}

/** Estimated duration of a template, in whole minutes, warm-up and cool-down included. */
export function estimatedMinutes(programme: Programme, templateId: string): number {
  const template = programme.templates.find((t) => t.id === templateId);
  if (!template) throw new Error(`Unknown template: ${templateId}`);
  return Math.round(estimateSeconds(programme, layoutSession(programme, template.exercises, template.mainCount)) / 60);
}

/** Name shown for an exercise of the programme: the current rung of a ladder, or the loaded exercise. */
export function exerciseName(programme: Programme, exerciseId: string): string {
  const state = programme.states[exerciseId];
  if (!state) throw new Error(`Missing state for ${exerciseId}`);
  return state.kind === 'ladder' ? getStep(getProgression(exerciseId), state.stepIndex).name : getLoadedExercise(exerciseId).name;
}

/** Estimated minutes of today's session as prescribed, removed exercises (0 sets) included as nothing (D-31). */
export function estimatedDayMinutes(programme: Programme, prescriptions: readonly Prescription[]): number {
  return Math.round(estimateSeconds(programme, prescriptions) / 60);
}

export interface TestOption {
  progressionId: string;
  name: string;
  /** Rungs the user can pick from (doable with their equipment), easiest first. */
  steps: { id: string; name: string; metric: Prescription['metric'] }[];
  /** Only the rung is asked, no max test (D-66). */
  noMax?: true;
}

/** Asked at the bilan without a max test: one more max would be too long, no question sent everyone to the bottom (D-66). */
const ASKED_LADDERS: readonly string[] = ['hinge'];

/**
 * Ladders of the bilan: one to test per main family, plus figures when they are a goal, main or
 * second (D-25), then those only asked about (D-66).
 */
export function testOptions(goal: Goal, equipment: readonly Equipment[], secondaryGoal?: SecondaryGoal): TestOption[] {
  const ids = [...mainLadders(equipment)];
  if (trainsFigures({ goal, ...(secondaryGoal ? { secondaryGoal } : {}) })) {
    ids.push(...PROGRESSIONS.filter((p) => p.family === 'skill' && !p.unlockAt && isProgressionAvailable(p, equipment)).map((p) => p.id));
  }
  return [...ids, ...ASKED_LADDERS].map((id) => {
    const p = getProgression(id);
    return {
      progressionId: id,
      name: p.name,
      steps: p.steps.filter((s) => isStepAvailable(s, equipment)).map((s) => ({ id: s.id, name: s.name, metric: s.metric })),
      ...(ASKED_LADDERS.includes(id) ? { noMax: true as const } : {}),
    };
  });
}
