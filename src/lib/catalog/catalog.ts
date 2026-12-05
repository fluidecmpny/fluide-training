// Exercise catalog: DATA, not logic (CLAUDE.md, D-04).
// Adding a rung or an exercise must never require touching the engine.
// UI-facing strings are in French on purpose (D-07).
//
// TODO: have these ladders reviewed by a qualified coach (MANDAT, garde-fous).

import type { LoadedExercise, Progression } from '../engine/types';

export const PROGRESSIONS: Progression[] = [
  {
    id: 'push',
    family: 'push',
    name: 'Pompes',
    steps: [
      { id: 'wall_pushup', name: 'Pompes murales', metric: 'reps', cue: 'Corps gainé, mains au mur à hauteur d’épaules.' },
      { id: 'incline_pushup', name: 'Pompes inclinées', metric: 'reps', cue: 'Mains sur une table ou un banc stable, corps aligné.' },
      { id: 'knee_pushup', name: 'Pompes sur les genoux', metric: 'reps', cue: 'Genoux au sol, hanches alignées avec le buste.' },
      { id: 'pushup', name: 'Pompes', metric: 'reps', cue: 'Coudes à 45°, poitrine jusqu’à frôler le sol.' },
      { id: 'diamond_pushup', name: 'Pompes diamant', metric: 'reps', cue: 'Mains jointes sous la poitrine, coudes serrés.' },
      { id: 'decline_pushup', name: 'Pompes déclinées', metric: 'reps', cue: 'Pieds surélevés, bassin qui ne s’affaisse pas.' },
      { id: 'archer_pushup', name: 'Pompes archer', metric: 'reps', cue: 'Un bras plie, l’autre reste tendu sur le côté.' },
      { id: 'pseudo_planche_pushup', name: 'Pompes pseudo-planche', metric: 'reps', cue: 'Mains au niveau des hanches, épaules en avant des mains.' },
    ],
  },
  {
    id: 'pull_bar',
    family: 'pull',
    name: 'Tractions',
    requires: ['pullup_bar'],
    steps: [
      { id: 'dead_hang', name: 'Suspension passive', metric: 'seconds', cue: 'Bras tendus, épaules relâchées, respiration calme.' },
      { id: 'scapular_pullup', name: 'Tractions scapulaires', metric: 'reps', cue: 'Bras tendus, on tire uniquement avec les omoplates.' },
      { id: 'negative_pullup', name: 'Tractions négatives', metric: 'reps', cue: 'Monter en sautant, descendre en 4 à 5 secondes.' },
      { id: 'band_pullup', name: 'Tractions assistées élastique', metric: 'reps', cue: 'Élastique sous le pied ou le genou, amplitude complète.', requires: ['bands'] },
      { id: 'chinup', name: 'Tractions supination', metric: 'reps', cue: 'Paumes vers soi, menton au-dessus de la barre.' },
      { id: 'pullup', name: 'Tractions pronation', metric: 'reps', cue: 'Paumes vers l’avant, bras tendus en bas.' },
      { id: 'wide_pullup', name: 'Tractions prise large', metric: 'reps', cue: 'Mains plus écartées que les épaules, poitrine vers la barre.' },
      { id: 'archer_pullup', name: 'Tractions archer', metric: 'reps', cue: 'On monte vers une main, l’autre bras reste tendu.' },
    ],
  },
  {
    id: 'pull_row',
    family: 'pull',
    name: 'Tirage horizontal',
    steps: [
      { id: 'superman', name: 'Superman', metric: 'reps', cue: 'Allongé sur le ventre, lever bras et jambes, tenir 2 s.' },
      { id: 'band_row', name: 'Tirage élastique', metric: 'reps', cue: 'Élastique ancré à hauteur de poitrine, serrer les omoplates.', requires: ['bands'] },
      { id: 'table_row_bent', name: 'Rowing sous table, jambes fléchies', metric: 'reps', cue: 'Table solide et stable uniquement. Poitrine vers le bord.' },
      { id: 'table_row', name: 'Rowing sous table, jambes tendues', metric: 'reps', cue: 'Corps gainé comme une planche, tirer la poitrine au bord.' },
      { id: 'table_row_elevated', name: 'Rowing sous table, pieds surélevés', metric: 'reps', cue: 'Pieds sur une chaise, corps horizontal.' },
    ],
  },
  {
    id: 'legs',
    family: 'legs',
    name: 'Squats',
    steps: [
      { id: 'assisted_squat', name: 'Squat assisté', metric: 'reps', cue: 'Tenir un support, descendre en contrôlant.' },
      { id: 'squat', name: 'Squat', metric: 'reps', cue: 'Talons au sol, genoux dans l’axe des pieds.' },
      { id: 'lunge', name: 'Fentes alternées', metric: 'reps', cue: 'Reps par jambe. Genou arrière qui frôle le sol.' },
      { id: 'bulgarian_split_squat', name: 'Squat bulgare', metric: 'reps', cue: 'Reps par jambe. Pied arrière sur une chaise.' },
      { id: 'assisted_pistol', name: 'Pistol squat assisté', metric: 'reps', cue: 'Reps par jambe. Tenir un support, jambe libre tendue.' },
      { id: 'pistol_squat', name: 'Pistol squat', metric: 'reps', cue: 'Reps par jambe. Sur une jambe, descente contrôlée.' },
    ],
  },
  {
    id: 'core',
    family: 'core',
    name: 'Gainage',
    steps: [
      { id: 'knee_plank', name: 'Planche sur les genoux', metric: 'seconds', cue: 'Avant-bras au sol, bassin aligné.' },
      { id: 'plank', name: 'Planche', metric: 'seconds', cue: 'Corps droit, fessiers et abdos serrés.' },
      { id: 'plank_leg_lift', name: 'Planche jambe levée', metric: 'seconds', cue: 'Changer de jambe à mi-temps, bassin immobile.' },
      { id: 'tuck_hollow', name: 'Hollow body groupé', metric: 'seconds', cue: 'Bas du dos plaqué au sol, genoux vers la poitrine.' },
      { id: 'hollow_body', name: 'Hollow body', metric: 'seconds', cue: 'Bas du dos plaqué au sol, bras et jambes tendus.' },
    ],
  },
  {
    id: 'handstand',
    family: 'skill',
    name: 'Équilibre (ATR)',
    steps: [
      { id: 'pike_hold', name: 'Pike hold', metric: 'seconds', cue: 'Mains au sol, hanches hautes, poids sur les épaules.' },
      { id: 'wall_walk_hold', name: 'Appui mur, ventre face au mur', metric: 'seconds', cue: 'Remonter les pieds au mur, mains proches du mur.' },
      { id: 'chest_to_wall_handstand', name: 'ATR ventre au mur', metric: 'seconds', cue: 'Corps aligné, regard entre les mains.' },
      { id: 'freestanding_handstand', name: 'ATR libre', metric: 'seconds', cue: 'Tentatives courtes, sortir en roulade ou en pivot.' },
    ],
  },
  {
    id: 'muscle_up',
    family: 'skill',
    name: 'Muscle-up',
    requires: ['pullup_bar'],
    unlockAt: { progression: 'pull_bar', step: 'pullup' },
    steps: [
      { id: 'explosive_pullup', name: 'Tractions explosives', metric: 'reps', cue: 'Tirer le plus haut possible, poitrine à la barre.' },
      { id: 'negative_muscle_up', name: 'Muscle-up négatif', metric: 'reps', cue: 'Partir au-dessus de la barre, descendre lentement.' },
      { id: 'muscle_up', name: 'Muscle-up', metric: 'reps', cue: 'Tirage explosif puis bascule des poignets.' },
    ],
  },
];

export const LOADED_EXERCISES: LoadedExercise[] = [
  { id: 'overhead_press', family: 'push', name: 'Développé militaire', cue: 'Gainé, pousser les haltères au-dessus de la tête.', requires: ['dumbbells'] },
  { id: 'dumbbell_row', family: 'pull', name: 'Rowing haltère un bras', cue: 'Appui sur un banc, coude vers la hanche.', requires: ['dumbbells'] },
  { id: 'goblet_squat', family: 'legs', name: 'Squat gobelet', cue: 'Haltère contre la poitrine, buste droit.', requires: ['dumbbells'] },
  { id: 'dumbbell_rdl', family: 'legs', name: 'Soulevé de terre jambes tendues', cue: 'Dos plat, hanches vers l’arrière.', requires: ['dumbbells'] },
];
