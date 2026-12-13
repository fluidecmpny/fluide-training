// Warm-up and cool-down for a session (D-18): general drills always, plus the areas
// the session trains. Coaching practice, not taken from a source (see catalog/sessions.ts).

import { COOLDOWN_DRILLS, WARMUP_DRILLS } from '../catalog/sessions';
import { getLoadedExercise, getProgression, isLadder } from './catalogQueries';
import type { Drill, Family } from './types';

type Area = Drill['area'];

const AREAS_BY_FAMILY: Record<Family, Area[]> = {
  push: ['upper', 'wrists'],
  pull: ['upper'],
  legs: ['lower'],
  core: [],
  skill: ['upper', 'wrists'],
};

function pick(drills: readonly Drill[], exerciseIds: readonly string[]): Drill[] {
  const families = exerciseIds.map((id) => (isLadder(id) ? getProgression(id).family : getLoadedExercise(id).family));
  const areas = new Set<Area>(['general', ...families.flatMap((f) => AREAS_BY_FAMILY[f])]);
  return drills.filter((d) => areas.has(d.area));
}

/** Drills to do before the first set of a session made of these exercises. */
export function warmupFor(exerciseIds: readonly string[]): Drill[] {
  return pick(WARMUP_DRILLS, exerciseIds);
}

/** Drills to do after the last set. */
export function cooldownFor(exerciseIds: readonly string[]): Drill[] {
  return pick(COOLDOWN_DRILLS, exerciseIds);
}
