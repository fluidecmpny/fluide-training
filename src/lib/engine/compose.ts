// Composing a session (D-41): the user starts from the proposed one, replaces, adds or removes
// exercises, for today or for good. Pure functions over ordered lists; sets, rests, supersets and
// duration stay the layout's job (layout.ts), the rebuild of kept sessions is in generate.ts.

import { getLoadedExercise, getProgression, isLadder } from './catalogQueries';
import { filterList, isFigure, isPickable, refreshTemplates } from './generate';
import { MAIN_EXERCISES } from './layout';
import type { Family, Programme, SessionList } from './types';

export { filterList, isFigure };

const FAMILIES: Family[] = ['push', 'pull', 'legs', 'core', 'skill'];
/** Families a training week should not miss. Figures are a goal, not a need. */
const NEEDED: Family[] = ['push', 'pull', 'legs', 'core'];

function familyOf(id: string): Family {
  return isLadder(id) ? getProgression(id).family : getLoadedExercise(id).family;
}

function templateOf(programme: Programme, templateId: string) {
  const template = programme.templates.find((t) => t.id === templateId);
  if (!template) throw new Error(`Unknown template: ${templateId}`);
  return template;
}

/** Today's version of a session, as a list to edit. */
export function templateList(programme: Programme, templateId: string): SessionList {
  const { exercises, mainCount } = templateOf(programme, templateId);
  return { exercises: [...exercises], mainCount: mainCount ?? MAIN_EXERCISES };
}

export interface ChoiceGroup {
  family: Family;
  exercises: string[];
}

/**
 * Exercises that can enter today's list, by family: doable with the equipment and progress, and
 * not in the list already. With `replacing`, the family of that exercise comes first, and a
 * figure is only swapped for a figure: figures have their own block, so mixing them would move
 * the roles of all the others. They enter an ordinary session through `addToSession`.
 */
export function sessionChoices(programme: Programme, day: readonly string[], replacing?: string): ChoiceGroup[] {
  const first = replacing === undefined ? undefined : familyOf(replacing);
  const order = first === undefined ? FAMILIES : [first, ...FAMILIES.filter((f) => f !== first)];
  const ids = Object.keys(programme.states).filter(
    (id) => !day.includes(id) && isPickable(programme, id) && (replacing === undefined || isFigure(id) === isFigure(replacing)),
  );
  return order
    .map((family) => ({ family, exercises: ids.filter((id) => familyOf(id) === family) }))
    .filter((group) => group.exercises.length > 0);
}

/** Adds an exercise: a figure after the figures already there, anything else as the last accessory. */
export function addToSession<T extends { id: string }>(items: readonly T[], added: T): T[] {
  if (!isFigure(added.id)) return [...items, added];
  const at = items.filter((item) => isFigure(item.id)).length;
  return [...items.slice(0, at), added, ...items.slice(at)];
}

function withoutCustom(programme: Programme, templateId: string): Programme {
  const { customSessions, ...rest } = programme;
  const others = Object.fromEntries(Object.entries(customSessions ?? {}).filter(([id]) => id !== templateId));
  return refreshTemplates({ ...rest, ...(Object.keys(others).length > 0 ? { customSessions: others } : {}) });
}

/**
 * Keeps a list as the user's own session for the next times. Every later rebuild starts from it.
 * A list identical to the proposed session is not kept: the session goes on following the engine.
 */
export function keepSession(programme: Programme, templateId: string, list: SessionList): Programme {
  templateOf(programme, templateId);
  const { exercises } = list;
  if (exercises.length === 0) throw new Error('A session needs at least one exercise');
  if (new Set(exercises).size !== exercises.length) throw new Error('An exercise appears twice');
  const unknown = exercises.find((id) => !isPickable(programme, id));
  if (unknown !== undefined) throw new Error(`Exercise not available: ${unknown}`);
  if (exercises.some((id, i) => i > 0 && isFigure(id) && !isFigure(exercises[i - 1]!))) throw new Error('Figures come first');
  if (!Number.isInteger(list.mainCount) || list.mainCount < 0 || list.mainCount > MAIN_EXERCISES) throw new Error('Invalid mainCount');

  // Never more main places than exercises to fill them: a later addition would become a main one.
  const kept = filterList(list, () => true);
  const proposed = withoutCustom(programme, templateId);
  if (JSON.stringify(templateList(proposed, templateId)) === JSON.stringify(kept)) return proposed;
  return refreshTemplates({ ...programme, customSessions: { ...programme.customSessions, [templateId]: kept } });
}

/** Back to the session proposed by the engine. */
export function resetSession(programme: Programme, templateId: string): Programme {
  templateOf(programme, templateId);
  return withoutCustom(programme, templateId);
}

/** Exercises of a kept session left out today: their equipment is missing, or they are locked again. */
export function hiddenExercises(programme: Programme, templateId: string): string[] {
  const shown = templateOf(programme, templateId).exercises;
  return (programme.customSessions?.[templateId]?.exercises ?? []).filter((id) => !shown.includes(id));
}

/** Push, pull, legs or core that none of these sessions trains. Counts presence, not balance. */
export function missingFamilies(sessions: readonly (readonly string[])[]): Family[] {
  const trained = new Set(sessions.flat().map(familyOf));
  return NEEDED.filter((family) => !trained.has(family));
}
