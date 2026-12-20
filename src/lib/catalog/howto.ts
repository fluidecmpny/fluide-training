// « Comment faire » sheets: DATA, not logic (CLAUDE.md, D-04, D-28).
// Keyed by rung id (Step.id), dumbbell exercise id (LoadedExercise.id) or drill id (Drill.id).
// Looked up at display time, never stored: editing a sheet needs no schema change.
// UI-facing strings are in French on purpose (D-07) and use « tu » (D-10).
// The short `cue` of the catalog stays the in-session headline; a sheet adds the detail.
//
// TODO: reviewed by fluideadmin only, not by a qualified coach (MANDAT, garde-fous).

import type { HowTo } from '../engine/types';

export const HOW_TO: Record<string, HowTo> = {
  // --- Push: pompes -------------------------------------------------------------
  wall_pushup: {
    setup: 'Debout face à un mur, à un grand pas. Mains à plat sur le mur, à hauteur et largeur d’épaules.',
    steps: [
      'Serre les fessiers et les abdos : ton corps forme une ligne droite des talons à la tête.',
      'Plie les coudes pour amener la poitrine vers le mur, coudes à environ 45° du corps.',
      'Arrête quand le nez frôle le mur.',
      'Pousse le mur pour revenir bras tendus, sans casser l’alignement.',
    ],
    breathing: 'Inspire en descendant, souffle en poussant.',
    mistakes: ['Pieds trop près du mur : l’exercice devient trop facile.', 'Fesses en arrière, corps cassé aux hanches.'],
  },
  incline_pushup: {
    setup: 'Mains sur un support stable (table, banc, plan de travail), un peu plus larges que les épaules. Pieds en arrière, corps aligné.',
    steps: [
      'Gaine le corps : fessiers serrés, nombril rentré.',
      'Descends la poitrine vers le bord du support, coudes à 45°.',
      'Frôle le support, puis pousse jusqu’aux bras tendus.',
    ],
    breathing: 'Inspire en descendant, souffle en poussant.',
    mistakes: ['Bassin qui s’affaisse vers le sol.', 'Coudes écartés à 90°, ce qui charge les épaules.', 'Demi-amplitude : la poitrine reste loin du support.'],
    safety: 'Vérifie que le support ne glisse pas et ne bascule pas avant la première répétition.',
  },
  knee_pushup: {
    setup: 'À quatre pattes, puis avance les mains : genoux au sol, mains un peu plus larges que les épaules, chevilles croisées ou posées.',
    steps: [
      'Aligne genoux, hanches et épaules : pas de fesses en l’air.',
      'Descends la poitrine vers le sol, coudes à 45°.',
      'Frôle le sol avec la poitrine, puis pousse jusqu’aux bras tendus.',
    ],
    breathing: 'Inspire en descendant, souffle en poussant.',
    mistakes: ['Fesses en l’air : c’est le buste seul qui descend.', 'Tête qui plonge avant la poitrine.'],
  },
  pushup: {
    setup: 'Mains au sol un peu plus larges que les épaules, doigts vers l’avant. Pieds joints ou écartés de la largeur du bassin, corps en planche.',
    steps: [
      'Serre fessiers et abdos : le corps reste une seule pièce du début à la fin.',
      'Descends en pliant les coudes, à environ 45° du corps.',
      'Va jusqu’à frôler le sol avec la poitrine.',
      'Pousse le sol pour revenir bras tendus.',
    ],
    breathing: 'Inspire en descendant, souffle en poussant.',
    mistakes: ['Bassin qui s’affaisse ou fesses trop hautes.', 'Coudes à 90° du corps.', 'Amplitude réduite pour faire plus de répétitions : une répétition partielle ne compte pas.'],
  },
  diamond_pushup: {
    setup: 'En position de pompe, mains rapprochées sous la poitrine : pouces et index forment un losange.',
    steps: [
      'Gaine le corps comme pour une pompe classique.',
      'Descends en gardant les coudes près du corps, vers l’arrière.',
      'Amène la poitrine vers tes mains, puis pousse jusqu’aux bras tendus.',
    ],
    breathing: 'Inspire en descendant, souffle en poussant.',
    mistakes: ['Coudes qui s’ouvrent sur les côtés.', 'Bassin qui lâche en fin de série.'],
    safety: 'Si tes poignets ou tes coudes tirent, écarte un peu les mains : la gêne n’est pas un signe d’efficacité.',
  },
  decline_pushup: {
    setup: 'Pieds posés sur une chaise, un banc ou une marche, mains au sol un peu plus larges que les épaules.',
    steps: [
      'Gaine fort : en pente, le bassin a tendance à tomber.',
      'Descends la poitrine vers le sol, coudes à 45°.',
      'Frôle le sol, puis pousse jusqu’aux bras tendus.',
    ],
    breathing: 'Inspire en descendant, souffle en poussant.',
    mistakes: ['Bas du dos creusé.', 'Tête qui touche le sol avant la poitrine.'],
    safety: 'Le support des pieds doit être stable et ne pas glisser.',
  },
  archer_pushup: {
    setup: 'En position de pompe, mains très écartées (presque deux fois la largeur des épaules), doigts légèrement tournés vers l’extérieur.',
    steps: [
      'Descends en pliant un seul bras ; l’autre reste tendu et glisse sur le côté.',
      'Amène la poitrine près de la main du bras plié.',
      'Pousse pour revenir au centre, puis change de côté à la répétition suivante.',
    ],
    breathing: 'Inspire en descendant, souffle en poussant.',
    mistakes: ['Le bras « tendu » plie et fait la moitié du travail.', 'Le corps pivote au lieu de rester face au sol.'],
  },
  pseudo_planche_pushup: {
    setup: 'En position de pompe, mains au niveau des hanches, doigts tournés vers l’extérieur ou vers les pieds. Penche les épaules en avant des mains.',
    steps: [
      'Garde les épaules en avant des mains pendant toute la série.',
      'Descends, coudes serrés le long du corps, vers l’arrière.',
      'Frôle le sol, puis pousse sans reculer les épaules.',
    ],
    breathing: 'Inspire en descendant, souffle en poussant.',
    mistakes: ['Les épaules reculent au-dessus des mains : ça redevient une pompe classique.', 'Bassin cassé, fesses en l’air.'],
    safety: 'Exigeant pour les poignets : échauffe-les bien et réduis l’inclinaison au moindre pincement.',
  },
  // --- Push: poussée verticale --------------------------------------------------
  pike_pushup: {
    setup: 'Mains au sol largeur d’épaules, monte les hanches pour former un V à l’envers. Jambes aussi tendues que possible, pieds rapprochés des mains.',
    steps: [
      'Plie les coudes pour descendre le sommet du crâne vers le sol, devant tes mains.',
      'Garde les hanches hautes pendant toute la descente.',
      'Frôle le sol avec la tête, puis pousse jusqu’aux bras tendus.',
    ],
    breathing: 'Inspire en descendant, souffle en poussant.',
    mistakes: ['Les hanches descendent : ça devient une pompe inclinée.', 'La tête descend entre les mains au lieu de devant.'],
  },
  elevated_pike_pushup: {
    setup: 'Pieds sur une chaise ou un banc, mains au sol largeur d’épaules. Monte les hanches au-dessus des épaules, buste presque vertical.',
    steps: [
      'Descends la tête vers le sol, devant tes mains, en pliant les coudes.',
      'Garde les hanches à l’aplomb des épaules.',
      'Frôle le sol, puis pousse jusqu’aux bras tendus.',
    ],
    breathing: 'Inspire en descendant, souffle en poussant.',
    mistakes: ['Mains trop loin du support : les hanches retombent.', 'Coudes qui s’ouvrent complètement sur les côtés.'],
    safety: 'Support stable uniquement. Descends lentement : la tête approche du sol.',
  },
  wall_hspu_negative: {
    setup: 'Monte en appui renversé ventre face au mur (comme pour l’ATR ventre au mur), mains à une vingtaine de centimètres du mur.',
    steps: [
      'Bras tendus, corps gainé, regard entre les mains.',
      'Plie les coudes et descends la tête vers le sol en 3 à 5 secondes.',
      'Pose la tête doucement, ou sors de l’appui en redescendant les pieds.',
      'Remonte en appui pour la répétition suivante.',
    ],
    breathing: 'Souffle lentement pendant la descente.',
    mistakes: ['Chute rapide en fin de descente.', 'Dos très creusé, ventre décollé du mur.'],
    safety: 'Pose un coussin ou un tapis plié sous la tête. Arrête la série dès que tu ne contrôles plus la descente.',
  },
  wall_hspu: {
    setup: 'En appui renversé ventre face au mur, mains largeur d’épaules à une vingtaine de centimètres du mur, coussin sous la tête.',
    steps: [
      'Descends en contrôle jusqu’à ce que la tête frôle le coussin.',
      'Pousse fort jusqu’aux bras tendus, en restant gainé.',
      'Garde les coudes légèrement vers l’avant, pas complètement écartés.',
    ],
    breathing: 'Inspire en descendant, souffle en poussant.',
    mistakes: ['Ventre qui se décolle du mur et dos qui se creuse.', 'Demi-amplitude en haut ou en bas.'],
    safety: 'Coussin sous la tête obligatoire. Fin de série dès que la descente n’est plus contrôlée.',
  },
};
