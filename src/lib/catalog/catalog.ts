// Exercise catalog: DATA, not logic (CLAUDE.md, D-04).
// Adding a rung or an exercise must never require touching the engine.
// The user's level is stored as a rung INDEX: existing ladders only grow at the end,
// never in the middle (D-19). A new movement = a new ladder.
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
      { id: 'incline_pushup', name: 'Pompes inclinées', metric: 'reps', cue: 'Mains sur un support stable, à hauteur de hanche ou plus, corps aligné.' },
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
    // The Superman pulls nothing (SPORT-01, D-66). Without elastics the next rung is a table row,
    // too hard for a beginner: rings, a dumbbell or a loaded backpack take the place meanwhile.
    waiting: { from: 'table_row_bent', standIns: ['ring_row', 'dumbbell_row', 'pull_bag'], opensAfter: ['pull_bag', 'dumbbell_row'] },
    steps: [
      { id: 'superman', name: 'Superman', metric: 'reps', cue: 'Allongé sur le ventre, lever bras et jambes, tenir 2 s.', retired: true },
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
      { id: 'lunge', perSide: true, name: 'Fentes alternées', metric: 'reps', cue: 'Répétitions par jambe. Genou arrière qui frôle le sol.' },
      { id: 'bulgarian_split_squat', perSide: true, name: 'Squat bulgare', metric: 'reps', cue: 'Répétitions par jambe. Pied arrière sur une chaise.' },
      { id: 'assisted_pistol', perSide: true, name: 'Pistol squat assisté', metric: 'reps', cue: 'Répétitions par jambe. Tenir un support, jambe libre tendue.' },
      { id: 'pistol_squat', perSide: true, name: 'Pistol squat', metric: 'reps', cue: 'Répétitions par jambe. Sur une jambe, descente contrôlée.' },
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
  // --- Added in S05 (D-19) ---------------------------------------------------
  {
    id: 'hinge',
    family: 'legs',
    name: 'Fessiers et ischios',
    steps: [
      { id: 'glute_bridge', name: 'Pont fessier', metric: 'reps', cue: 'Sur le dos, pieds à plat, monter le bassin en serrant les fessiers.' },
      { id: 'single_leg_glute_bridge', name: 'Pont fessier une jambe', metric: 'reps', perSide: true, cue: 'Répétitions par jambe. Une jambe tendue en l’air, bassin de niveau.' },
      { id: 'single_leg_hip_thrust', name: 'Hip thrust une jambe', metric: 'reps', perSide: true, cue: 'Répétitions par jambe. Haut du dos sur un canapé, monter jusqu’à l’alignement épaule-genou.' },
      { id: 'sliding_leg_curl', name: 'Leg curl glissé', metric: 'reps', cue: 'Talons sur une serviette, sol lisse. Bassin haut, ramener les talons vers les fesses.' },
      { id: 'single_leg_sliding_leg_curl', name: 'Leg curl glissé une jambe', metric: 'reps', perSide: true, cue: 'Répétitions par jambe. Bassin haut tout du long.' },
      { id: 'nordic_negative', name: 'Nordic négatif', metric: 'reps', cue: 'Pieds calés sous un meuble lourd. Descendre le buste le plus lentement possible, mains prêtes à amortir.' },
    ],
  },
  {
    id: 'push_vertical',
    family: 'push',
    name: 'Poussée verticale',
    unlockAt: { progression: 'push', step: 'knee_pushup' },
    steps: [
      { id: 'pike_pushup', name: 'Pompes piquées', metric: 'reps', cue: 'Hanches hautes, la tête descend devant les mains.' },
      { id: 'elevated_pike_pushup', name: 'Pompes piquées pieds surélevés', metric: 'reps', cue: 'Pieds sur une chaise, hanches au-dessus des épaules.' },
      { id: 'wall_hspu_negative', name: 'Pompes en équilibre au mur, négatives', metric: 'reps', cue: 'Ventre face au mur, descendre la tête vers le sol en 3 à 5 s.' },
      { id: 'wall_hspu', name: 'Pompes en équilibre au mur', metric: 'reps', cue: 'Ventre face au mur, la tête frôle le sol, pousser jusqu’aux bras tendus.' },
    ],
  },
  {
    id: 'core_side',
    family: 'core',
    name: 'Gainage latéral',
    steps: [
      { id: 'knee_side_plank', name: 'Planche latérale sur les genoux', metric: 'seconds', perSide: true, cue: 'Secondes par côté. Coude sous l’épaule, hanche haute.' },
      { id: 'side_plank', name: 'Planche latérale', metric: 'seconds', perSide: true, cue: 'Secondes par côté. Corps aligné des pieds à la tête.' },
      { id: 'side_plank_leg_lift', name: 'Planche latérale jambe levée', metric: 'seconds', perSide: true, cue: 'Secondes par côté. Jambe du dessus levée, bassin immobile.' },
    ],
  },
  {
    id: 'core_dynamic',
    family: 'core',
    name: 'Gainage dynamique',
    steps: [
      { id: 'dead_bug', name: 'Dead bug', metric: 'reps', perSide: true, cue: 'Répétitions par côté. Bas du dos plaqué, bras et jambe opposés s’allongent lentement.' },
      { id: 'lying_leg_raise', name: 'Relevés de jambes au sol', metric: 'reps', cue: 'Bas du dos plaqué, jambes tendues qui descendent lentement.' },
      { id: 'hanging_knee_raise', name: 'Relevés de genoux suspendu', metric: 'reps', cue: 'Suspendu à la barre, genoux vers la poitrine sans balancer.', requires: ['pullup_bar'] },
      { id: 'hanging_leg_raise', name: 'Relevés de jambes suspendu', metric: 'reps', cue: 'Jambes tendues jusqu’à l’horizontale, descente contrôlée.', requires: ['pullup_bar'] },
      { id: 'toes_to_bar', name: 'Pieds à la barre', metric: 'reps', cue: 'Monter les pieds jusqu’à la barre, sans élan.', requires: ['pullup_bar'] },
    ],
  },
  {
    id: 'shoulder_health',
    family: 'pull',
    name: 'Santé des épaules',
    requires: ['bands'],
    steps: [
      { id: 'band_pull_apart', name: 'Écarté élastique', metric: 'reps', cue: 'Bras tendus devant soi, écarter l’élastique jusqu’à la poitrine.' },
      { id: 'band_face_pull', name: 'Face pull élastique', metric: 'reps', cue: 'Élastique ancré à hauteur des yeux, tirer vers le visage, coudes hauts.' },
    ],
  },
  {
    id: 'l_sit',
    family: 'skill',
    name: 'L-sit',
    steps: [
      { id: 'foot_supported_l_sit', name: 'L-sit pieds au sol', metric: 'seconds', cue: 'Mains sur deux chaises stables, épaules basses, fesses décollées, talons au sol.' },
      { id: 'tuck_l_sit', name: 'L-sit groupé', metric: 'seconds', cue: 'Genoux groupés contre la poitrine, épaules basses.' },
      { id: 'one_leg_l_sit', name: 'L-sit une jambe', metric: 'seconds', cue: 'Une jambe tendue, l’autre groupée ; changer à chaque série.' },
      { id: 'full_l_sit', name: 'L-sit', metric: 'seconds', cue: 'Jambes tendues à l’horizontale, pointes de pieds tendues.' },
    ],
  },
  {
    id: 'front_lever',
    family: 'skill',
    name: 'Front lever',
    requires: ['pullup_bar'],
    unlockAt: { progression: 'pull_bar', step: 'pullup' },
    steps: [
      { id: 'tuck_front_lever', name: 'Front lever groupé', metric: 'seconds', cue: 'Bras tendus, genoux à la poitrine, dos horizontal.' },
      { id: 'advanced_tuck_front_lever', name: 'Front lever groupé avancé', metric: 'seconds', cue: 'Dos plat, cuisses écartées de la poitrine.' },
      { id: 'one_leg_front_lever', name: 'Front lever une jambe', metric: 'seconds', cue: 'Une jambe tendue, l’autre groupée ; changer à chaque série.' },
      { id: 'straddle_front_lever', name: 'Front lever jambes écartées', metric: 'seconds', cue: 'Jambes tendues et écartées, corps horizontal.' },
    ],
  },
  // --- Added in S10, lot 2 (D-29): optional accessories ------------------------
  // Kettlebell ladders progress by movement at a constant load: no bell weight is stored,
  // the user picks a bell mastered for about 12 reps (see the sheets).
  {
    id: 'kb_hinge',
    family: 'legs',
    name: 'Fessiers et ischios, kettlebell',
    requires: ['kettlebell'],
    steps: [
      { id: 'kb_deadlift', name: 'Soulevé de terre kettlebell', metric: 'reps', cue: 'Kettlebell entre les pieds, hanches vers l’arrière, dos plat.' },
      { id: 'kb_two_hand_swing', name: 'Swing à deux mains', metric: 'reps', cue: 'Les hanches propulsent, les bras ne font que tenir. Jusqu’à hauteur de poitrine.' },
      { id: 'kb_one_hand_swing', name: 'Swing à une main', metric: 'reps', perSide: true, cue: 'Répétitions par bras. Épaule basse, buste qui ne tourne pas.' },
    ],
  },
  {
    id: 'kb_squat',
    family: 'legs',
    name: 'Squat kettlebell',
    requires: ['kettlebell'],
    steps: [
      { id: 'kb_goblet_squat', name: 'Squat gobelet kettlebell', metric: 'reps', cue: 'Kettlebell tenue par les cornes contre la poitrine, buste droit.' },
      { id: 'kb_pause_goblet_squat', name: 'Squat gobelet pause', metric: 'reps', cue: 'Tenir 3 s en bas, sans s’affaisser, puis remonter.' },
      { id: 'kb_goblet_lunge', name: 'Fentes arrière gobelet', metric: 'reps', perSide: true, cue: 'Répétitions par jambe. Kettlebell contre la poitrine, grand pas en arrière.' },
    ],
  },
  {
    id: 'ball_core',
    family: 'core',
    name: 'Gainage swiss ball',
    requires: ['swiss_ball'],
    steps: [
      { id: 'ball_plank', name: 'Planche avant-bras sur ballon', metric: 'seconds', cue: 'Avant-bras sur le ballon, corps aligné, le ballon ne bouge pas.' },
      { id: 'ball_rollout', name: 'Rollout sur ballon', metric: 'reps', cue: 'À genoux, rouler le ballon devant soi sans creuser le dos.' },
      { id: 'ball_stir_the_pot', name: 'Touiller la marmite', metric: 'reps', perSide: true, cue: 'Répétitions par sens. En planche sur le ballon, petits cercles avec les avant-bras.' },
    ],
  },
  {
    id: 'ball_hamstring',
    family: 'legs',
    name: 'Ischios swiss ball',
    requires: ['swiss_ball'],
    steps: [
      { id: 'ball_bridge', name: 'Pont pieds sur ballon', metric: 'reps', cue: 'Sur le dos, talons sur le ballon, monter le bassin et tenir 2 s.' },
      { id: 'ball_leg_curl', name: 'Leg curl sur ballon', metric: 'reps', cue: 'Bassin haut, ramener le ballon vers les fesses avec les talons.' },
      { id: 'ball_single_leg_curl', name: 'Leg curl sur ballon une jambe', metric: 'reps', perSide: true, cue: 'Répétitions par jambe. Une jambe en l’air, bassin de niveau.' },
    ],
  },
  {
    id: 'wheel_rollout',
    family: 'core',
    name: 'Roue abdominale',
    requires: ['ab_wheel'],
    steps: [
      { id: 'wheel_kneeling_partial', name: 'Rollout à genoux, mi-amplitude', metric: 'reps', cue: 'À genoux, rouler à mi-chemin, bas du dos neutre.' },
      { id: 'wheel_kneeling', name: 'Rollout à genoux', metric: 'reps', cue: 'Rouler loin sans creuser le dos, revenir en serrant les abdos.' },
      { id: 'wheel_standing_wall', name: 'Rollout debout vers un mur', metric: 'reps', cue: 'Debout, rouler jusqu’au mur qui arrête la roue.' },
    ],
  },
  {
    id: 'ring_row',
    family: 'pull',
    name: 'Rowing aux anneaux',
    requires: ['rings'],
    steps: [
      { id: 'ring_row_incline', name: 'Rowing anneaux, buste haut', metric: 'reps', cue: 'Pieds proches de l’ancrage, corps incliné, tirer la poitrine aux mains.' },
      { id: 'ring_row_horizontal', name: 'Rowing anneaux, corps horizontal', metric: 'reps', cue: 'Anneaux bas, corps gainé comme une planche.' },
      { id: 'ring_row_elevated', name: 'Rowing anneaux, pieds surélevés', metric: 'reps', cue: 'Pieds sur une chaise, corps horizontal, coudes près du corps.' },
      { id: 'ring_archer_row', name: 'Rowing archer aux anneaux', metric: 'reps', perSide: true, cue: 'Répétitions par bras. On tire vers une main, l’autre bras reste tendu.' },
    ],
  },
  // Rope skipping in timed intervals: same unit as a hold, no new metric (D-29).
  {
    id: 'jump_rope',
    family: 'legs',
    name: 'Corde à sauter',
    requires: ['jump_rope'],
    steps: [
      { id: 'rope_basic', name: 'Sauts à la corde, pieds joints', metric: 'seconds', cue: 'Petits sauts sur l’avant du pied, les poignets font tourner la corde.' },
      { id: 'rope_alternate', name: 'Sauts à la corde, pas de course', metric: 'seconds', cue: 'Un pied après l’autre, comme en courant sur place.' },
      { id: 'rope_double_under', name: 'Double sauts à la corde', metric: 'seconds', cue: 'Deux tours de corde par saut, saut un peu plus haut. Repos dès que ça casse.' },
    ],
  },
  // --- Added in S16 (D-49): upper body without equipment ------------------------
  // Without a bar the floor mostly trains the rear shoulders and upper back, far less the lats.
  {
    id: 'back_floor',
    family: 'pull',
    name: 'Dos au sol',
    steps: [
      { id: 'floor_elbow_press', name: 'Appui des coudes au sol', metric: 'reps', cue: 'Sur le dos, enfoncer les coudes pour décoller le haut du dos, tenir 2 s.' },
      { id: 'prone_w_raise', name: 'W au sol', metric: 'reps', cue: 'Sur le ventre, bras en W, décoller les bras en serrant les omoplates, tenir 2 s.' },
      { id: 'reverse_snow_angel', name: 'Ange inversé', metric: 'reps', cue: 'Sur le ventre, bras tendus, du dessus de la tête jusqu’aux hanches sans toucher le sol.' },
      { id: 'sliding_floor_pull', name: 'Tirage glissé au sol', metric: 'reps', cue: 'Sur le ventre, sol lisse, avant-bras fixes : tirer le corps vers l’avant.' },
    ],
  },
  {
    id: 'triceps_bodyweight',
    family: 'push',
    name: 'Triceps au poids du corps',
    steps: [
      { id: 'wall_triceps_extension', name: 'Extensions triceps au mur', metric: 'reps', cue: 'Avant-bras vers le mur, puis tendre les bras. Corps aligné.' },
      { id: 'table_triceps_extension', name: 'Extensions triceps sur table', metric: 'reps', cue: 'Mains sur le bord d’une table stable, coudes serrés, tendre les bras.' },
      { id: 'knee_triceps_extension', name: 'Extensions triceps au sol, sur les genoux', metric: 'reps', cue: 'Des avant-bras posés aux bras tendus, coudes serrés.' },
      { id: 'floor_triceps_extension', name: 'Extensions triceps au sol', metric: 'reps', cue: 'Depuis la planche sur les avant-bras, tendre les deux bras ensemble.' },
    ],
  },
  {
    id: 'shoulder_taps',
    family: 'push',
    name: 'Touches d’épaules',
    // No wall handstand rung (D-50): progress would lead there without checking the balance it needs.
    steps: [
      { id: 'bear_shoulder_tap', name: 'Touches d’épaules à quatre pattes', metric: 'reps', perSide: true, cue: 'Répétitions par côté. Genoux décollés de quelques centimètres, bassin immobile.' },
      { id: 'plank_shoulder_tap', name: 'Touches d’épaules en planche', metric: 'reps', perSide: true, cue: 'Répétitions par côté. Bras tendus, pieds écartés, bassin immobile.' },
      { id: 'elevated_shoulder_tap', name: 'Touches d’épaules pieds surélevés', metric: 'reps', perSide: true, cue: 'Répétitions par côté. Pieds sur une chaise stable, corps aligné.' },
    ],
  },
  // --- Added in S18 (D-58): legs without equipment, sideways and at the ankle -------
  // Order of the rungs not sourced, to be reviewed by a coach.
  {
    id: 'side_lunge',
    family: 'legs',
    name: 'Fentes latérales',
    steps: [
      { id: 'assisted_half_side_lunge', name: 'Demi-fente latérale avec appui', metric: 'reps', perSide: true, cue: 'Répétitions par jambe. Tenir un support, descendre à mi-hauteur sur une jambe, l’autre tendue.' },
      { id: 'side_lunge_full', name: 'Fente latérale', metric: 'reps', perSide: true, cue: 'Répétitions par jambe. Grand pas de côté, hanches vers l’arrière, l’autre jambe tendue.' },
      { id: 'assisted_cossack_squat', name: 'Squat cosaque avec appui', metric: 'reps', perSide: true, cue: 'Répétitions par jambe. Tenir un support, descendre bas sur une jambe, talon au sol.' },
      { id: 'cossack_squat', name: 'Squat cosaque', metric: 'reps', perSide: true, cue: 'Répétitions par jambe. Descendre bas sur une jambe, talon au sol, l’autre jambe tendue.' },
    ],
  },
  {
    id: 'hip_side',
    family: 'legs',
    name: 'Côté de hanche',
    steps: [
      { id: 'clamshell', name: 'Coquillage', metric: 'reps', perSide: true, cue: 'Répétitions par côté. Allongé sur le côté, genoux pliés, ouvrir le genou sans rouler le bassin.' },
      { id: 'side_lying_leg_raise', name: 'Levée de jambe allongé', metric: 'reps', perSide: true, cue: 'Répétitions par côté. Jambe du dessus tendue, monter le talon, orteils vers l’avant.' },
      { id: 'knee_side_plank_leg_raise', name: 'Planche latérale sur le genou, jambe levée', metric: 'reps', perSide: true, cue: 'Répétitions par côté. Appui avant-bras et genou, bassin haut, lever la jambe du dessus.' },
      { id: 'side_plank_leg_raise', name: 'Planche latérale, jambe levée', metric: 'reps', perSide: true, cue: 'Répétitions par côté. Appui avant-bras et pied, corps aligné, lever la jambe du dessus.' },
    ],
  },
  {
    id: 'calves',
    family: 'legs',
    name: 'Mollets',
    steps: [
      { id: 'floor_calf_raise', name: 'Mollets au sol', metric: 'reps', cue: 'Une main au mur, monter sur la pointe des pieds, tenir 1 s, redescendre lentement.' },
      { id: 'step_calf_raise', name: 'Mollets sur une marche', metric: 'reps', cue: 'Avant du pied sur la marche, une main sur la rampe, talons plus bas que la marche.' },
      { id: 'single_leg_floor_calf_raise', name: 'Mollets au sol, une jambe', metric: 'reps', perSide: true, cue: 'Répétitions par jambe. Une main au mur, monter haut, redescendre lentement.' },
      { id: 'single_leg_step_calf_raise', name: 'Mollets sur une marche, une jambe', metric: 'reps', perSide: true, cue: 'Répétitions par jambe. Une main sur la rampe, talon plus bas que la marche.' },
    ],
  },
  // --- Added in S21 (D-66) ------------------------------------------------------
  // Backpack ladders progress by movement: like the kettlebell, the load is not stored, the sheets
  // say how to fill the bag. Order of the rungs not sourced, to be reviewed by a coach.
  {
    id: 'pull_bag',
    family: 'pull',
    name: 'Tirage au sac à dos',
    steps: [
      { id: 'bag_row_one_arm', name: 'Rowing au sac à dos, un bras', metric: 'reps', perSide: true, cue: 'Répétitions par bras. L’autre main en appui sur une chaise stable, dos plat, coude vers la hanche.' },
      { id: 'bag_row_two_hands', name: 'Rowing au sac à dos, deux mains', metric: 'reps', cue: 'Buste penché, dos plat, genoux fléchis. Tirer le sac vers le nombril.' },
      { id: 'bag_row_pause', name: 'Rowing au sac à dos, pause en haut', metric: 'reps', cue: 'Comme à deux mains, tenir 2 s en haut, omoplates serrées.' },
    ],
  },
  // Partly sourced: Tsaklis 2015 (PMC4492645) rates the bridge with the heels on a chair medium for
  // the hamstrings and the sliding leg curl high. First and third rungs: judgement.
  {
    id: 'hamstring_floor',
    family: 'legs',
    name: 'Ischios sans matériel',
    startsAt: { progression: 'hinge', step: 'sliding_leg_curl', at: 'eccentric_sliding_leg_curl' },
    steps: [
      { id: 'heels_far_bridge', name: 'Pont talons éloignés', metric: 'reps', cue: 'Sur le dos, talons loin des fesses, orteils levés. Monter le bassin, tenir 2 s.' },
      { id: 'chair_heel_bridge', name: 'Pont talons sur une chaise', metric: 'reps', cue: 'Talons sur une chaise calée contre un mur. Monter le bassin en tirant les talons vers soi.' },
      { id: 'single_leg_chair_heel_bridge', name: 'Pont talon sur une chaise, une jambe', metric: 'reps', perSide: true, cue: 'Répétitions par jambe. Un talon sur la chaise calée, l’autre jambe levée, bassin de niveau.' },
      { id: 'eccentric_sliding_leg_curl', name: 'Leg curl glissé, descente seule', metric: 'reps', cue: 'Talons sur une serviette, sol lisse. Bassin haut, éloigner les talons en 4 s, puis poser le bassin.' },
    ],
  },
  {
    id: 'back_extension',
    family: 'core',
    name: 'Bas du dos',
    steps: [
      { id: 'bird_dog', name: 'Bird dog', metric: 'reps', perSide: true, cue: 'Répétitions par côté. À quatre pattes, tendre un bras et la jambe opposée, tenir 2 s, bassin immobile.' },
      { id: 'prone_back_extension', name: 'Extension du buste au sol', metric: 'reps', cue: 'Sur le ventre, bras le long du corps, décoller la poitrine de quelques centimètres, tenir 2 s.' },
      { id: 'superman_hold', name: 'Superman', metric: 'reps', cue: 'Sur le ventre, décoller bras et jambes, tenir 2 s.' },
    ],
  },
  {
    id: 'bag_curl',
    family: 'pull',
    name: 'Biceps au sac à dos',
    steps: [
      { id: 'bag_curl_two_hands', name: 'Curl au sac à dos', metric: 'reps', cue: 'Sac tenu à deux mains, coudes collés au corps, descente lente.' },
      { id: 'bag_curl_slow', name: 'Curl au sac à dos, descente en 4 s', metric: 'reps', cue: 'Monter normalement, redescendre en comptant 4 s.' },
    ],
  },
  {
    id: 'band_curl',
    family: 'pull',
    name: 'Biceps élastique',
    requires: ['bands'],
    steps: [
      { id: 'band_curl_two_arms', name: 'Curl élastique', metric: 'reps', cue: 'Élastique sous les pieds, coudes collés au corps, descente lente.' },
      { id: 'band_curl_one_arm', name: 'Curl élastique, un bras', metric: 'reps', perSide: true, cue: 'Répétitions par bras. Élastique sous un pied, coude collé au corps.' },
    ],
  },
  {
    id: 'bottle_raise',
    family: 'push',
    name: 'Épaules, côté',
    steps: [
      { id: 'bottle_lateral_raise', name: 'Élévations latérales, bouteilles d’eau', metric: 'reps', cue: 'Une bouteille pleine par main, bras presque tendus, monter jusqu’aux épaules, pas plus.' },
      { id: 'bottle_lateral_raise_pause', name: 'Élévations latérales, bouteilles, pause en haut', metric: 'reps', cue: 'Tenir 2 s à hauteur d’épaules, redescendre lentement.' },
    ],
  },
];

export const LOADED_EXERCISES: LoadedExercise[] = [
  { id: 'overhead_press', family: 'push', name: 'Développé militaire', cue: 'Gainé, pousser les haltères au-dessus de la tête.', requires: ['dumbbells'] },
  { id: 'dumbbell_row', family: 'pull', name: 'Rowing haltère un bras', cue: 'Répétitions par bras. Appui sur un banc, coude vers la hanche.', requires: ['dumbbells'], perSide: true },
  { id: 'goblet_squat', family: 'legs', name: 'Squat gobelet', cue: 'Haltère contre la poitrine, buste droit.', requires: ['dumbbells'] },
  { id: 'dumbbell_rdl', family: 'legs', name: 'Soulevé de terre roumain', cue: 'Dos plat, hanches vers l’arrière.', requires: ['dumbbells'] },
  // --- Added in S05 (D-19) ---
  { id: 'floor_press', family: 'push', name: 'Développé au sol', cue: 'Sur le dos, coudes à 45°, ils touchent le sol en bas.', requires: ['dumbbells'] },
  { id: 'reverse_lunge', family: 'legs', name: 'Fentes arrière haltères', cue: 'Répétitions par jambe. Grand pas en arrière, buste droit.', requires: ['dumbbells'], perSide: true },
  { id: 'biceps_curl', family: 'pull', name: 'Curl haltères', cue: 'Coudes collés au corps, descente lente.', requires: ['dumbbells'] },
  { id: 'lateral_raise', family: 'push', name: 'Élévations latérales', cue: 'Bras presque tendus, monter jusqu’aux épaules, pas plus.', requires: ['dumbbells'] },
  { id: 'triceps_extension', family: 'push', name: 'Extension triceps au-dessus de la tête', cue: 'Un haltère à deux mains, coudes pointés vers le haut.', requires: ['dumbbells'] },
  // --- Added in S21 (D-66) ---
  { id: 'rear_delt_fly', family: 'pull', name: 'Oiseau', cue: 'Buste penché, dos plat, ouvrir les bras sur les côtés. Léger.', requires: ['dumbbells'] },
  { id: 'hammer_curl', family: 'pull', name: 'Curl marteau', cue: 'Paumes face à face, coudes collés au corps, descente lente.', requires: ['dumbbells'] },
  { id: 'dumbbell_hip_thrust', family: 'legs', name: 'Hip thrust haltère', cue: 'Haut du dos sur un canapé, haltère sur les hanches, tenu à deux mains.', requires: ['dumbbells'] },
  { id: 'dumbbell_split_squat', family: 'legs', name: 'Squat bulgare haltères', cue: 'Répétitions par jambe. Pied arrière sur une chaise calée, un haltère par main.', requires: ['dumbbells'], perSide: true },
  { id: 'dumbbell_calf_raise', family: 'legs', name: 'Mollets haltères', cue: 'Monter sur la pointe des pieds, tenir 1 s, redescendre lentement.', requires: ['dumbbells'] },
  { id: 'dumbbell_pullover', family: 'pull', name: 'Pull-over haltère', cue: 'Sur le dos, un haltère à deux mains, bras presque tendus, passer derrière la tête.', requires: ['dumbbells'] },
];
