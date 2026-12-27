// Warm-up and cool-down for a session (D-18): general drills always, plus the areas
// the session trains. Coaching practice, not taken from a source (see catalog/sessions.ts).

import { COOLDOWN_DRILLS, WARMUP_DRILLS } from '../catalog/sessions';
import { getLoadedExercise, getProgression, isLadder } from './catalogQueries';
import type { AgeBracket, Drill, Equipment, Family } from './types';

type Area = Drill['area'];

const AREAS_BY_FAMILY: Record<Family, Area[]> = {
  push: ['upper', 'wrists'],
  pull: ['upper'],
  legs: ['lower'],
  core: [],
  skill: ['upper', 'wrists'],
};

/**
 * Drills for the trained areas. A drill needing equipment (D-29) is skipped when it is not
 * owned; when owned, it takes the place of the drill it `replaces`, at that drill's position.
 * Several owned alternatives for the same drill: the first one listed wins.
 * A drill kept for one age bracket (D-55) is skipped for everyone else.
 */
function pick(drills: readonly Drill[], exerciseIds: readonly string[], equipment: readonly Equipment[], ageBracket?: AgeBracket): Drill[] {
  const families = exerciseIds.map((id) => (isLadder(id) ? getProgression(id).family : getLoadedExercise(id).family));
  const areas = new Set<Area>(['general', ...families.flatMap((f) => AREAS_BY_FAMILY[f])]);
  const usable = drills.filter((d) => areas.has(d.area) && (d.onlyFor === undefined || d.onlyFor === ageBracket) && (d.requires ?? []).every((e) => equipment.includes(e)));
  const alternatives = usable.filter((d) => d.replaces);
  return usable.filter((d) => !d.replaces).map((d) => alternatives.find((a) => a.replaces === d.id) ?? d);
}

/** Drills to do before the first set of a session made of these exercises. */
export function warmupFor(exerciseIds: readonly string[], equipment: readonly Equipment[] = [], ageBracket?: AgeBracket): Drill[] {
  return pick(WARMUP_DRILLS, exerciseIds, equipment, ageBracket);
}

/** Drills to do after the last set. */
export function cooldownFor(exerciseIds: readonly string[], equipment: readonly Equipment[] = []): Drill[] {
  return pick(COOLDOWN_DRILLS, exerciseIds, equipment);
}
