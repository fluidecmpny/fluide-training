// « Comment faire » sheets: DATA, not logic (CLAUDE.md, D-04, D-28).
// Keyed by rung id (Step.id), dumbbell exercise id (LoadedExercise.id) or drill id (Drill.id).
// Looked up at display time, never stored: editing a sheet needs no schema change.
// UI-facing strings are in French on purpose (D-07) and use « tu » (D-10).
// The short `cue` of the catalog stays the in-session headline; a sheet adds the detail.
//
// TODO: reviewed by fluideadmin only, not by a qualified coach (MANDAT, garde-fous).

import type { HowTo } from '../engine/types';

export const HOW_TO: Record<string, HowTo> = {
};
