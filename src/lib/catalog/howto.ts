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
  // --- Pull: tractions ----------------------------------------------------------
  dead_hang: {
    setup: 'Saisis la barre paumes vers l’avant, mains un peu plus larges que les épaules. Pieds décollés, ou pointes posées sur une chaise si la barre est basse.',
    steps: [
      'Laisse le corps pendre, bras complètement tendus.',
      'Relâche les épaules vers les oreilles sans te crisper, jambes immobiles.',
      'Tiens le temps visé, puis repose les pieds avant de lâcher.',
    ],
    breathing: 'Respire calmement et régulièrement, sans bloquer.',
    mistakes: ['Se balancer.', 'Bloquer sa respiration.'],
    safety: 'Si une épaule fait mal (pas seulement les avant-bras qui brûlent), arrête et redescends.',
  },
  scapular_pullup: {
    setup: 'Suspendu à la barre, bras tendus, prise paumes vers l’avant un peu plus large que les épaules.',
    steps: [
      'Sans plier les coudes, tire les omoplates vers le bas et l’arrière : le corps monte de quelques centimètres.',
      'Tiens une seconde en haut, poitrine légèrement ouverte.',
      'Redescends lentement jusqu’à la suspension complète.',
    ],
    breathing: 'Souffle en tirant, inspire en redescendant.',
    mistakes: ['Plier les bras : c’est un mouvement d’épaules uniquement.', 'Utiliser l’élan des jambes.'],
  },
  negative_pullup: {
    setup: 'Une chaise ou une marche sous la barre. Prise paumes vers l’avant ou vers toi, largeur d’épaules.',
    steps: [
      'Monte en sautant ou en t’aidant de la chaise jusqu’au menton au-dessus de la barre.',
      'Retire l’appui des pieds et freine : descends en 4 à 5 secondes.',
      'Contrôle jusqu’aux bras tendus, puis repose les pieds.',
    ],
    breathing: 'Souffle lentement pendant toute la descente.',
    mistakes: ['Lâcher en fin de descente : les derniers centimètres comptent.', 'Descente trop rapide (moins de 3 secondes).'],
    safety: 'Les négatives fatiguent beaucoup les muscles : des courbatures marquées les jours suivants sont fréquentes au début.',
  },
  band_pullup: {
    setup: 'Accroche un élastique à la barre, passe-le sous un pied ou un genou. Prise paumes vers l’avant, un peu plus large que les épaules.',
    steps: [
      'Pars bras tendus, épaules engagées (omoplates tirées vers le bas).',
      'Tire jusqu’à passer le menton au-dessus de la barre.',
      'Redescends en contrôle jusqu’aux bras complètement tendus.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Rebondir en bas sur l’élastique.', 'S’arrêter avant les bras tendus.'],
    safety: 'Vérifie que l’élastique est bien noué et sans entaille : un élastique qui lâche part violemment.',
  },
  chinup: {
    setup: 'Prise paumes vers toi, mains largeur d’épaules, bras tendus.',
    steps: [
      'Engage les épaules en tirant les omoplates vers le bas.',
      'Tire les coudes vers les hanches jusqu’à passer le menton au-dessus de la barre.',
      'Redescends en contrôle jusqu’aux bras tendus.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Balancer les jambes pour s’aider.', 'Tendre le cou pour « gagner » le menton.', 'Remonter sans avoir tendu les bras en bas.'],
  },
  pullup: {
    setup: 'Prise paumes vers l’avant, mains un peu plus larges que les épaules, bras tendus, jambes serrées.',
    steps: [
      'Engage les épaules en tirant les omoplates vers le bas.',
      'Tire les coudes vers le bas et l’arrière, poitrine vers la barre.',
      'Passe le menton au-dessus de la barre.',
      'Redescends en contrôle jusqu’aux bras tendus.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Utiliser l’élan (kipping).', 'Demi-répétitions sans bras tendus en bas.'],
  },
  wide_pullup: {
    setup: 'Prise paumes vers l’avant, mains nettement plus larges que les épaules (environ une fois et demie).',
    steps: [
      'Engage les épaules, poitrine ouverte.',
      'Tire la poitrine vers la barre en gardant les coudes vers l’extérieur.',
      'Menton au-dessus de la barre, puis redescends en contrôle jusqu’aux bras tendus.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Prise si large que l’amplitude devient minuscule.', 'Épaules qui remontent vers les oreilles.'],
  },
  archer_pullup: {
    setup: 'Prise large, paumes vers l’avant.',
    steps: [
      'Tire vers une main : ce bras plie, l’autre reste presque tendu le long de la barre.',
      'Monte jusqu’au menton au-dessus de la main du bras plié.',
      'Redescends en contrôle, puis change de côté à la répétition suivante.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Le bras « tendu » plie et partage l’effort.', 'Le corps tourne autour de la barre.'],
  },
  // --- Pull: tirage horizontal --------------------------------------------------
  superman: {
    setup: 'Allongé sur le ventre, bras tendus devant toi, jambes tendues, front vers le sol.',
    steps: [
      'Décolle en même temps bras, buste et jambes de quelques centimètres.',
      'Serre les omoplates et les fessiers, tiens 2 secondes.',
      'Redescends en douceur.',
    ],
    breathing: 'Souffle en montant, inspire en redescendant.',
    mistakes: ['Lever la tête vers le plafond : le regard reste vers le sol.', 'Monter par à-coups, trop haut.'],
  },
  band_row: {
    setup: 'Ancre l’élastique à hauteur de poitrine (porte fermée, poteau). Recule jusqu’à ce qu’il soit tendu bras devant toi, pieds largeur de bassin.',
    steps: [
      'Tire les poignées vers le bas des côtes, coudes près du corps.',
      'Serre les omoplates l’une vers l’autre en fin de mouvement.',
      'Reviens bras tendus en résistant à l’élastique.',
    ],
    breathing: 'Souffle en tirant, inspire en revenant.',
    mistakes: ['Se pencher en arrière pour tirer.', 'Épaules qui montent vers les oreilles.'],
    safety: 'Côté porte : ancre du côté qui se ferme vers toi, pour que la porte ne s’ouvre pas sous la traction.',
  },
  table_row_bent: {
    setup: 'Allongé sous une table solide, poitrine sous le bord. Saisis le bord, mains largeur d’épaules, genoux pliés, pieds à plat.',
    steps: [
      'Monte le bassin pour aligner genoux, hanches et épaules.',
      'Tire la poitrine vers le bord de la table en serrant les omoplates.',
      'Redescends en contrôle jusqu’aux bras tendus.',
    ],
    breathing: 'Souffle en tirant, inspire en redescendant.',
    mistakes: ['Bassin qui reste au sol.', 'Tirer avec le menton au lieu de la poitrine.'],
    safety: 'Table lourde et stable uniquement : teste-la en tirant dessus avant de t’y suspendre. Jamais une table pliante ou en verre.',
  },
  table_row: {
    setup: 'Sous une table solide, mains sur le bord largeur d’épaules, jambes tendues, talons au sol.',
    steps: [
      'Gaine le corps comme une planche, des talons aux épaules.',
      'Tire la poitrine vers le bord en serrant les omoplates.',
      'Redescends en contrôle jusqu’aux bras tendus.',
    ],
    breathing: 'Souffle en tirant, inspire en redescendant.',
    mistakes: ['Hanches qui s’affaissent en fin de série.', 'Demi-amplitude en haut.'],
    safety: 'Table lourde et stable uniquement : teste-la avant. Jamais une table pliante ou en verre.',
  },
  table_row_elevated: {
    setup: 'Sous une table solide, mains sur le bord, pieds posés sur une chaise : corps horizontal.',
    steps: [
      'Gaine le corps, fessiers serrés.',
      'Tire la poitrine jusqu’au bord de la table.',
      'Redescends en contrôle jusqu’aux bras tendus.',
    ],
    breathing: 'Souffle en tirant, inspire en redescendant.',
    mistakes: ['Bassin qui casse.', 'Mouvement saccadé.'],
    safety: 'Table et chaise stables uniquement : teste-les avant. Jamais une table pliante ou en verre.',
  },
  // --- Pull: santé des épaules ---------------------------------------------------
  band_pull_apart: {
    setup: 'Debout, l’élastique tenu à deux mains devant toi, bras tendus à hauteur d’épaules, mains largeur d’épaules.',
    steps: [
      'Écarte les bras sur les côtés en gardant les bras presque tendus.',
      'Amène l’élastique jusqu’à la poitrine en serrant les omoplates.',
      'Reviens lentement à la position de départ.',
    ],
    breathing: 'Souffle en écartant, inspire en revenant.',
    mistakes: ['Hausser les épaules.', 'Creuser le bas du dos pour finir le mouvement.'],
  },
  band_face_pull: {
    setup: 'Ancre l’élastique à hauteur des yeux. Tiens-le à deux mains, paumes vers le bas, bras tendus devant toi.',
    steps: [
      'Tire l’élastique vers ton visage, coudes hauts et écartés.',
      'En fin de mouvement, tourne les mains vers l’arrière : poings près des oreilles.',
      'Reviens lentement bras tendus.',
    ],
    breathing: 'Souffle en tirant, inspire en revenant.',
    mistakes: ['Coudes qui descendent : ça devient un tirage horizontal.', 'Se pencher en arrière.'],
  },
};
