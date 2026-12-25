// Session recipes and warm-up / cool-down drills: DATA, not logic (CLAUDE.md, D-04, D-18).
//
// A blueprint lists slots in execution order. Each slot takes the first choice that is
// available with the user's equipment, unlocked and not already in the session.
// Order follows ACSM 2009: « large before small muscle group exercises, multiple-joint
// exercises before single-joint ». The engine treats the first three non-skill exercises
// as the main block; `main` slots must therefore come first and be exactly three.
// `skill` slots are only used for the « Callisthénie » goal.
// `accessory` slots are filled while the estimated duration fits the announced one.
//
// Warm-up and cool-down are coaching practice, NOT taken from a source: neither the
// ACSM 2026 position stand nor the 2009 abstract address them (S05).
// TODO: have the blueprints and drills reviewed by a qualified coach (MANDAT, garde-fous).

import type { Drill, SessionBlueprint } from '../engine/types';

export const SESSION_BLUEPRINTS: SessionBlueprint[] = [
  {
    id: 'A',
    name: 'Séance A',
    slots: [
      { block: 'skill', choices: ['handstand', 'l_sit'] },
      // Vertical pull + horizontal push, alternated (antagonist superset), then a squat pattern.
      { block: 'main', choices: ['pull_bar', 'pull_row'] },
      { block: 'main', choices: ['push'] },
      { block: 'main', choices: ['legs'] },
      // Kettlebell hinge first when owned (D-31): it takes this slot instead of adding a second hinge.
      { block: 'accessory', choices: ['kb_hinge', 'hinge', 'dumbbell_rdl'] },
      { block: 'accessory', choices: ['core'] },
      { block: 'accessory', choices: ['pull_row', 'dumbbell_row', 'shoulder_health'] },
      { block: 'accessory', choices: ['floor_press'] },
      // Equipment ladders first (D-29, option b): they take the dynamic core slot, never a third one.
      { block: 'accessory', choices: ['wheel_rollout', 'ball_core', 'core_dynamic'] },
      { block: 'accessory', choices: ['biceps_curl'] },
      { block: 'accessory', choices: ['shoulder_health'] },
      // Bodyweight only: keeps long sessions fuller once vertical pushing is unlocked.
      // No third core exercise on purpose: a shorter honest session beats core filler.
      { block: 'accessory', choices: ['push_vertical'] },
      // Optional accessories (D-29): an empty slot without the equipment, so nothing changes
      // for anyone else. In A, kb_hinge is normally already taken by the hinge slot (D-31), so
      // this slot falls to the swiss ball: hamstrings, not a second hinge.
      { block: 'accessory', choices: ['kb_hinge', 'ball_hamstring'] },
      { block: 'accessory', choices: ['ring_row'] },
      { block: 'accessory', choices: ['jump_rope'] },
      // Upper body without equipment (D-49): last, and only where time is left
      // over once the exercises above have all their sets.
      { block: 'accessory', choices: ['back_floor'], onlyIfRoom: true },
      { block: 'accessory', choices: ['triceps_bodyweight'], onlyIfRoom: true },
    ],
  },
  {
    id: 'B',
    name: 'Séance B',
    slots: [
      { block: 'skill', choices: ['muscle_up', 'front_lever', 'l_sit', 'handstand'] },
      // Horizontal pull + vertical push (horizontal until unlocked), then a hip hinge.
      { block: 'main', choices: ['pull_row', 'pull_bar'] },
      { block: 'main', choices: ['push_vertical', 'push'] },
      { block: 'main', choices: ['dumbbell_rdl', 'hinge'] },
      { block: 'accessory', choices: ['legs', 'goblet_squat'] },
      { block: 'accessory', choices: ['core_side'] },
      { block: 'accessory', choices: ['pull_bar', 'dumbbell_row', 'shoulder_health'] },
      { block: 'accessory', choices: ['overhead_press', 'push'] },
      { block: 'accessory', choices: ['reverse_lunge', 'goblet_squat'] },
      { block: 'accessory', choices: ['ball_core', 'wheel_rollout', 'core_dynamic'] },
      { block: 'accessory', choices: ['lateral_raise'] },
      { block: 'accessory', choices: ['triceps_extension'] },
      // Optional accessories (D-29), see session A.
      { block: 'accessory', choices: ['kb_squat', 'ball_hamstring'] },
      { block: 'accessory', choices: ['ring_row'] },
      { block: 'accessory', choices: ['jump_rope'] },
      // Upper body without equipment (D-49), see session A.
      { block: 'accessory', choices: ['back_floor'], onlyIfRoom: true },
      { block: 'accessory', choices: ['shoulder_taps'], onlyIfRoom: true },
    ],
  },
];

export const WARMUP_DRILLS: Drill[] = [
  { id: 'march_jacks', name: 'Montées de genoux ou jumping jacks', cue: '1 à 2 min, rythme qui monte doucement.', area: 'general' },
  // Optional accessories (D-29): when owned, they take the place of march_jacks; rower first.
  { id: 'rower_warmup', name: 'Rameur', cue: '3 min, rythme facile qui monte doucement.', area: 'general', requires: ['rower'], replaces: 'march_jacks' },
  { id: 'rope_warmup', name: 'Corde à sauter', cue: '2 min en petits sauts souples, pauses libres.', area: 'general', requires: ['jump_rope'], replaces: 'march_jacks' },
  { id: 'arm_circles', name: 'Cercles de bras', cue: '10 vers l’avant, 10 vers l’arrière.', area: 'upper' },
  { id: 'scap_pushup', name: 'Pompes scapulaires', cue: '10, bras tendus : seules les omoplates bougent.', area: 'upper' },
  { id: 'wrist_circles', name: 'Rotations et appuis des poignets', cue: '10 rotations, puis 20 s d’appui doigts vers l’avant et vers l’arrière.', area: 'wrists' },
  { id: 'hip_circles', name: 'Cercles de hanches', cue: '10 dans chaque sens.', area: 'lower' },
  { id: 'bodyweight_squat_slow', name: 'Squats lents', cue: '10, descente en 3 s.', area: 'lower' },
  { id: 'glute_bridge_warmup', name: 'Ponts fessiers', cue: '10, tenir 2 s en haut.', area: 'lower' },
];

export const COOLDOWN_DRILLS: Drill[] = [
  { id: 'breathing', name: 'Respiration lente', cue: '1 min allongé, expiration plus longue que l’inspiration.', area: 'general' },
  { id: 'chest_stretch', name: 'Étirement pectoraux au mur', cue: '30 s par côté, sans forcer.', area: 'upper' },
  { id: 'lat_stretch', name: 'Étirement du dos (posture de l’enfant)', cue: '45 s, bras loin devant.', area: 'upper' },
  { id: 'hip_flexor_stretch', name: 'Étirement fléchisseurs de hanche', cue: '30 s par côté, en fente basse.', area: 'lower' },
  { id: 'hamstring_stretch', name: 'Étirement ischio-jambiers', cue: '30 s par côté, dos droit.', area: 'lower' },
];
