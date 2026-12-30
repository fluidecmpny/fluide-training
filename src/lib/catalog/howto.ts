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
    setup: 'Mains sur un support stable à hauteur de hanche ou plus (table, plan de travail), un peu plus larges que les épaules. Pieds en arrière, corps aligné. Plus le support est bas, plus c’est dur : sur un banc bas, c’est plus dur que sur les genoux.',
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
    safety: 'Ancré dans une porte : ferme-la à clé et place-toi du côté où elle s’ouvre en poussant. En tirant, tu la plaques contre son cadre au lieu de l’ouvrir.',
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
  // --- Legs: squats -----------------------------------------------------------
  assisted_squat: {
    setup: 'Debout face à un support stable (dossier de chaise lourde, rampe, montant de porte), pieds largeur d’épaules, pointes légèrement ouvertes. Tiens le support à deux mains.',
    steps: [
      'Envoie les hanches vers l’arrière et plie les genoux, comme pour t’asseoir.',
      'Descends aussi bas que tu peux en gardant les talons au sol, en t’aidant des bras juste ce qu’il faut.',
      'Remonte en poussant dans les talons, jusqu’aux jambes tendues.',
    ],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Tirer surtout avec les bras : ils aident, les jambes travaillent.', 'Talons qui se décollent.'],
  },
  squat: {
    setup: 'Debout, pieds largeur d’épaules ou un peu plus, pointes légèrement ouvertes. Bras tendus devant toi pour l’équilibre.',
    steps: [
      'Envoie les hanches vers l’arrière et plie les genoux en même temps.',
      'Garde les genoux dans l’axe des pieds et le buste fier.',
      'Descends au moins jusqu’aux cuisses parallèles au sol, si tes talons restent au sol.',
      'Remonte en poussant le sol avec tout le pied.',
    ],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Genoux qui rentrent vers l’intérieur.', 'Talons qui décollent.', 'Dos qui s’arrondit en bas.'],
  },
  lunge: {
    setup: 'Debout, pieds largeur de bassin, mains sur les hanches.',
    steps: [
      'Fais un grand pas en avant.',
      'Descends à la verticale jusqu’à ce que le genou arrière frôle le sol, buste droit.',
      'Pousse sur le pied avant pour revenir debout.',
      'Alterne les jambes. Compte les répétitions par jambe.',
    ],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Pas trop court : le genou avant part loin devant.', 'Genou avant qui rentre vers l’intérieur.', 'Buste qui se penche vers l’avant.'],
  },
  bulgarian_split_squat: {
    setup: 'Dos à une chaise ou un banc, à environ un grand pas. Pose le dessus du pied arrière sur le siège.',
    steps: [
      'Descends à la verticale en pliant la jambe avant, buste droit ou légèrement penché.',
      'Va jusqu’à ce que le genou arrière approche du sol.',
      'Pousse dans le talon avant pour remonter.',
      'Fais toutes les répétitions d’une jambe, puis change. Compte les répétitions par jambe.',
    ],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Pied avant trop près de la chaise : le talon décolle.', 'Pousser avec la jambe arrière.'],
    safety: 'Chaise stable, calée contre un mur si elle glisse.',
  },
  assisted_pistol: {
    setup: 'Debout sur une jambe à côté d’un support stable, une main dessus. L’autre jambe tendue devant toi.',
    steps: [
      'Descends lentement sur la jambe d’appui, hanches vers l’arrière, jambe libre tendue devant.',
      'Garde le talon au sol et le genou dans l’axe du pied.',
      'Descends aussi bas que tu contrôles, puis remonte en t’aidant du support le moins possible.',
      'Compte les répétitions par jambe.',
    ],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Genou qui rentre vers l’intérieur.', 'Tomber en bas au lieu de descendre.'],
    safety: 'Descends seulement jusqu’où tu peux remonter. Une douleur dans le genou (pas la fatigue musculaire) arrête la série.',
  },
  pistol_squat: {
    setup: 'Debout sur une jambe, l’autre tendue devant toi, bras tendus devant pour l’équilibre.',
    steps: [
      'Descends lentement sur la jambe d’appui, hanches vers l’arrière, jambe libre décollée du sol.',
      'Garde le talon au sol et le genou dans l’axe du pied.',
      'Descends jusqu’en bas, puis remonte sans élan.',
      'Compte les répétitions par jambe.',
    ],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Rebondir en bas.', 'Genou qui rentre vers l’intérieur.', 'Talon qui décolle.'],
    safety: 'Garde un support à portée de main pour les premières séances. Une douleur dans le genou arrête la série.',
  },
  // --- Legs: charnière de hanche ----------------------------------------------
  glute_bridge: {
    setup: 'Allongé sur le dos, genoux pliés, pieds à plat largeur de bassin, talons à une main des fesses. Bras le long du corps.',
    steps: [
      'Pousse dans les talons pour monter le bassin.',
      'Serre les fessiers en haut : épaules, hanches et genoux alignés.',
      'Tiens une seconde, puis redescends sans poser complètement les fesses.',
    ],
    breathing: 'Souffle en montant, inspire en redescendant.',
    mistakes: ['Creuser le bas du dos en haut au lieu de serrer les fessiers.', 'Pousser sur les pointes de pieds.'],
  },
  single_leg_glute_bridge: {
    setup: 'Comme le pont fessier, mais une jambe tendue en l’air dans le prolongement de la cuisse.',
    steps: [
      'Pousse dans le talon de la jambe au sol pour monter le bassin.',
      'Garde le bassin de niveau : il ne doit pas pencher du côté de la jambe levée.',
      'Redescends en contrôle. Fais toutes les répétitions d’un côté, puis change.',
    ],
    breathing: 'Souffle en montant, inspire en redescendant.',
    mistakes: ['Bassin qui bascule d’un côté.', 'Monter avec le bas du dos.'],
  },
  single_leg_hip_thrust: {
    setup: 'Le haut du dos (sous les omoplates) appuyé contre un canapé ou un banc stable, fesses au sol, un pied à plat, l’autre jambe levée.',
    steps: [
      'Pousse dans le talon au sol pour monter le bassin.',
      'Monte jusqu’à l’alignement épaule, hanche, genou, menton rentré.',
      'Serre le fessier une seconde, puis redescends en contrôle.',
      'Fais toutes les répétitions d’un côté, puis change.',
    ],
    breathing: 'Souffle en montant, inspire en redescendant.',
    mistakes: ['Dos qui se cambre en haut.', 'Pied trop loin : ce sont les ischios qui travaillent au lieu des fessiers.'],
    safety: 'Le support doit être lourd ou calé contre un mur : il ne doit pas reculer.',
  },
  sliding_leg_curl: {
    setup: 'Sur le dos, sur un sol lisse (parquet, carrelage). Talons sur une serviette ou des chaussettes, genoux pliés.',
    steps: [
      'Monte le bassin comme pour un pont fessier.',
      'Fais glisser les talons vers l’avant jusqu’aux jambes presque tendues, bassin haut.',
      'Ramène les talons vers les fesses en gardant le bassin haut.',
    ],
    breathing: 'Inspire en tendant les jambes, souffle en les ramenant.',
    mistakes: ['Laisser tomber le bassin pendant que les jambes s’allongent.', 'Aller trop vite.'],
    safety: 'Une crampe à l’arrière de la cuisse est fréquente au début : arrête, étire doucement, reprends plus tard.',
  },
  single_leg_sliding_leg_curl: {
    setup: 'Comme le leg curl glissé, mais un seul talon sur la serviette, l’autre jambe levée.',
    steps: [
      'Monte le bassin.',
      'Fais glisser le talon vers l’avant, bassin haut, puis ramène-le vers les fesses.',
      'Fais toutes les répétitions d’un côté, puis change.',
    ],
    breathing: 'Inspire en tendant la jambe, souffle en la ramenant.',
    mistakes: ['Bassin qui bascule ou qui tombe.', 'Amplitude réduite.'],
    safety: 'Arrête à la première crampe.',
  },
  nordic_negative: {
    setup: 'À genoux sur un coussin, chevilles calées sous un meuble lourd (ou tenues par quelqu’un). Corps droit des genoux à la tête.',
    steps: [
      'Penche-toi vers l’avant en gardant les hanches tendues : le corps reste droit.',
      'Freine la chute avec l’arrière des cuisses, le plus lentement possible.',
      'Quand tu ne peux plus freiner, amortis avec les mains comme pour une pompe.',
      'Repousse-toi pour revenir à genoux.',
    ],
    breathing: 'Souffle lentement pendant la descente.',
    mistakes: ['Plier les hanches (fesses en arrière) pour se faciliter la descente.', 'Chuter sans freiner.'],
    safety: 'Très exigeant pour l’arrière des cuisses : peu de répétitions, mains prêtes à amortir, et fortes courbatures possibles au début. Le meuble doit être assez lourd pour ne pas bouger.',
  },
  // --- Core: gainage -------------------------------------------------------------
  knee_plank: {
    setup: 'Avant-bras au sol, coudes sous les épaules, genoux au sol, pieds relevés ou posés.',
    steps: [
      'Aligne genoux, hanches et épaules.',
      'Rentre légèrement le nombril et serre les fessiers.',
      'Tiens la position sans bouger le temps visé.',
    ],
    breathing: 'Respire normalement, sans bloquer.',
    mistakes: ['Fesses en l’air.', 'Bloquer sa respiration.'],
  },
  plank: {
    setup: 'Avant-bras au sol, coudes sous les épaules, jambes tendues sur la pointe des pieds.',
    steps: [
      'Forme une ligne droite des talons à la tête.',
      'Serre fessiers et abdos, pousse le sol avec les avant-bras.',
      'Regard vers le sol, juste devant tes mains. Tiens le temps visé.',
    ],
    breathing: 'Respire normalement, sans bloquer.',
    mistakes: ['Bassin qui s’affaisse : le bas du dos se creuse.', 'Fesses trop hautes.', 'Tête qui pend.'],
  },
  plank_leg_lift: {
    setup: 'En planche sur les avant-bras, pieds légèrement écartés.',
    steps: [
      'Lève une jambe tendue de quelques centimètres, sans tourner le bassin.',
      'Tiens la moitié du temps visé, puis change de jambe.',
      'Le bassin reste immobile et parallèle au sol.',
    ],
    breathing: 'Respire normalement, sans bloquer.',
    mistakes: ['Lever la jambe trop haut : le dos se creuse.', 'Bassin qui pivote.'],
  },
  tuck_hollow: {
    setup: 'Allongé sur le dos, genoux ramenés vers la poitrine, bras le long du corps ou tendus vers les pieds.',
    steps: [
      'Plaque le bas du dos au sol : aucun espace sous les lombaires.',
      'Décolle la tête et les épaules, menton légèrement rentré.',
      'Tiens la position le temps visé.',
    ],
    breathing: 'Respire par petites inspirations, sans relâcher le ventre.',
    mistakes: ['Le bas du dos se décolle.', 'Tirer sur la nuque.'],
  },
  hollow_body: {
    setup: 'Allongé sur le dos, bras tendus au-dessus de la tête, jambes tendues et serrées.',
    steps: [
      'Plaque le bas du dos au sol.',
      'Décolle épaules, bras et jambes : le corps forme une banane.',
      'Descends les jambes aussi bas que possible sans que le dos se décolle, puis tiens.',
    ],
    breathing: 'Respire par petites inspirations, sans relâcher le ventre.',
    mistakes: ['Lombaires qui se décollent : remonte les jambes ou plie les genoux.', 'Bras qui tombent derrière la tête.'],
  },
  knee_side_plank: {
    setup: 'Allongé sur le côté, coude sous l’épaule, genoux pliés à 90° l’un sur l’autre.',
    steps: [
      'Monte la hanche : genoux, hanches et épaules alignés.',
      'Tiens le temps visé, puis change de côté.',
    ],
    breathing: 'Respire normalement, sans bloquer.',
    mistakes: ['Hanche qui retombe.', 'Coude trop loin de l’épaule.'],
  },
  side_plank: {
    setup: 'Allongé sur le côté, coude sous l’épaule, jambes tendues, pieds l’un sur l’autre ou l’un devant l’autre.',
    steps: [
      'Monte la hanche : le corps forme une ligne des pieds à la tête.',
      'Ne laisse ni la hanche descendre ni les fesses partir en arrière.',
      'Tiens le temps visé, puis change de côté.',
    ],
    breathing: 'Respire normalement, sans bloquer.',
    mistakes: ['Hanche qui descend en fin de série.', 'Buste qui tourne vers le sol.'],
  },
  side_plank_leg_lift: {
    setup: 'En planche latérale, jambes tendues l’une sur l’autre.',
    steps: [
      'Lève la jambe du dessus, tendue, d’une vingtaine de centimètres.',
      'Garde la hanche haute et le bassin immobile.',
      'Tiens le temps visé, puis change de côté.',
    ],
    breathing: 'Respire normalement, sans bloquer.',
    mistakes: ['Jambe levée vers l’avant au lieu de dans l’axe du corps.', 'Hanche du dessous qui s’affaisse.'],
  },
  dead_bug: {
    setup: 'Sur le dos, bras tendus vers le plafond, hanches et genoux pliés à 90°, tibias parallèles au sol.',
    steps: [
      'Plaque le bas du dos au sol.',
      'Allonge lentement un bras derrière la tête et la jambe opposée vers le sol, sans les poser.',
      'Reviens au centre, puis change de côté. Compte les répétitions par côté.',
    ],
    breathing: 'Souffle en allongeant, inspire en revenant.',
    mistakes: ['Le bas du dos se décolle quand la jambe s’allonge.', 'Aller vite.'],
  },
  lying_leg_raise: {
    setup: 'Sur le dos, jambes tendues, mains à plat sous les fesses ou le long du corps.',
    steps: [
      'Plaque le bas du dos au sol.',
      'Monte les jambes tendues jusqu’à la verticale.',
      'Redescends lentement, et arrête-toi juste avant que le dos se décolle.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Bas du dos qui se creuse en bas du mouvement.', 'Laisser tomber les jambes.'],
  },
  hanging_knee_raise: {
    setup: 'Suspendu à la barre, bras tendus, épaules engagées (omoplates tirées vers le bas).',
    steps: [
      'Monte les genoux vers la poitrine en enroulant le bassin.',
      'Redescends lentement jusqu’aux jambes tendues.',
      'Coupe le balancement avant la répétition suivante.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Se balancer pour monter.', 'Monter les genoux sans enrouler le bassin.'],
  },
  hanging_leg_raise: {
    setup: 'Suspendu à la barre, bras tendus, épaules engagées, jambes serrées.',
    steps: [
      'Monte les jambes tendues jusqu’à l’horizontale.',
      'Tiens une seconde, puis redescends lentement.',
      'Coupe le balancement avant la répétition suivante.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Utiliser l’élan.', 'Plier les genoux en fin de série : ça redevient un relevé de genoux.'],
  },
  toes_to_bar: {
    setup: 'Suspendu à la barre, prise largeur d’épaules, bras tendus, épaules engagées.',
    steps: [
      'Enroule le bassin et monte les pieds jusqu’à toucher la barre.',
      'Pousse légèrement la barre vers le bas avec les bras tendus pour t’aider.',
      'Redescends en contrôle, sans te balancer.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Élan des hanches (kipping).', 'Toucher la barre avec les tibias.'],
  },
  // --- Figures: équilibre (ATR) -------------------------------------------------
  pike_hold: {
    setup: 'Mains au sol largeur d’épaules, doigts écartés. Monte les hanches pour former un V à l’envers, pieds rapprochés des mains.',
    steps: [
      'Pousse le sol, bras tendus, oreilles entre les bras.',
      'Avance les épaules au-dessus des mains pour charger les bras.',
      'Tiens le temps visé.',
    ],
    breathing: 'Respire calmement, sans bloquer.',
    mistakes: ['Bras pliés.', 'Dos rond : monte les hanches plutôt que de rapprocher les pieds à tout prix.'],
    safety: 'Échauffe bien les poignets avant.',
  },
  wall_walk_hold: {
    setup: 'À quatre pattes dos au mur, les pieds contre le mur.',
    steps: [
      'Monte les pieds le long du mur en reculant les mains vers le mur.',
      'Arrête-toi à une hauteur que tu contrôles, ventre face au mur, bras tendus.',
      'Tiens le temps visé, puis redescends en avançant les mains, pied après pied.',
    ],
    breathing: 'Respire calmement, sans bloquer.',
    mistakes: ['Se précipiter vers le mur.', 'Épaules qui s’affaissent : pousse le sol.'],
    safety: 'Espace dégagé autour de toi, pas de meuble derrière. Échauffe les poignets. Redescends toujours en marchant avec les mains, sans te laisser tomber.',
  },
  chest_to_wall_handstand: {
    setup: 'Monte en marchant les pieds au mur jusqu’à la verticale : mains à 10–20 cm du mur, ventre et pointes de pieds contre le mur.',
    steps: [
      'Pousse le sol, bras tendus, épaules vers les oreilles.',
      'Serre fessiers et abdos : corps aligné, sans dos creux.',
      'Regard entre les mains. Tiens le temps visé.',
    ],
    breathing: 'Respire calmement, sans bloquer.',
    mistakes: ['Dos très creusé, en banane.', 'Mains trop loin du mur.'],
    safety: 'Espace dégagé, sol non glissant. Redescends toujours en marchant avec les mains. Pas de tête en bas en cas de tension artérielle non contrôlée ou de problème aux yeux : demande un avis médical.',
  },
  freestanding_handstand: {
    setup: 'Face à un espace dégagé, sur un sol non glissant. Mains au sol largeur d’épaules, doigts écartés.',
    steps: [
      'Monte d’un coup de pied contrôlé, jambes l’une après l’autre.',
      'Corrige l’équilibre avec les doigts et la paume, corps gainé et aligné.',
      'Fais des tentatives courtes : le chrono compte le temps cumulé en équilibre.',
    ],
    breathing: 'Respire calmement, sans bloquer.',
    mistakes: ['Lancer trop fort et passer de l’autre côté.', 'Bras qui plient.'],
    safety: 'Apprends d’abord à sortir : pivot (une main se décale, on retombe sur les pieds de côté) ou roulade. Jamais près d’un meuble ou d’une vitre.',
  },
  // --- Figures: muscle-up --------------------------------------------------------
  explosive_pullup: {
    setup: 'Prise paumes vers l’avant, largeur d’épaules, bras tendus.',
    steps: [
      'Tire le plus vite et le plus haut possible : vise la poitrine à la barre, voire plus bas.',
      'Garde les jambes serrées, sans élan.',
      'Redescends en contrôle jusqu’aux bras tendus.',
    ],
    breathing: 'Souffle fort en tirant.',
    mistakes: ['Balancer les jambes.', 'Enchaîner des répétitions lentes : chaque répétition doit être explosive, sinon arrête la série.'],
  },
  negative_muscle_up: {
    setup: 'Monte au-dessus de la barre en t’aidant d’une chaise ou d’un saut : bras tendus, barre aux hanches.',
    steps: [
      'Descends lentement en pliant les bras : la poitrine s’approche de la barre.',
      'Passe la transition (poitrine au-dessus puis sous la barre) en contrôle.',
      'Finis par une traction négative jusqu’aux bras tendus.',
    ],
    breathing: 'Souffle lentement pendant la descente.',
    mistakes: ['Tomber à la transition.', 'Prise trop large.'],
    safety: 'Exigeant pour les coudes et les épaules : peu de répétitions, arrête à la moindre douleur articulaire.',
  },
  muscle_up: {
    setup: 'Prise paumes vers l’avant, mains largeur d’épaules ou un peu moins, poignets au-dessus de la barre si possible (prise « fausse »).',
    steps: [
      'Tire de façon explosive vers les hanches, poitrine au-dessus de la barre.',
      'Bascule les poignets et le buste par-dessus la barre.',
      'Pousse jusqu’aux bras tendus au-dessus de la barre.',
      'Redescends en contrôle.',
    ],
    breathing: 'Souffle fort pendant la traction et la bascule.',
    mistakes: ['Un bras passe avant l’autre (« poulet »).', 'Tirer vers le menton au lieu des hanches.'],
    safety: 'Arrête à la moindre douleur aux coudes ou aux épaules.',
  },
  // --- Figures: L-sit ------------------------------------------------------------
  foot_supported_l_sit: {
    setup: 'Assis entre deux chaises stables (ou au sol), mains sur les assises à côté des hanches, jambes tendues devant toi, talons au sol.',
    steps: [
      'Pousse fort, bras tendus, épaules basses (loin des oreilles).',
      'Décolle les fesses, en gardant les talons au sol.',
      'Tiens le temps visé.',
    ],
    breathing: 'Respire calmement, sans bloquer.',
    mistakes: ['Épaules qui remontent vers les oreilles.', 'Bras pliés.'],
    safety: 'Les chaises ne doivent ni glisser ni basculer : teste-les avant.',
  },
  tuck_l_sit: {
    setup: 'Mains sur deux chaises stables ou au sol à côté des hanches.',
    steps: [
      'Pousse, bras tendus, épaules basses.',
      'Décolle fesses et pieds, genoux groupés contre la poitrine.',
      'Tiens le temps visé.',
    ],
    breathing: 'Respire calmement, sans bloquer.',
    mistakes: ['Épaules qui remontent.', 'Pieds qui traînent au sol.'],
    safety: 'Chaises stables uniquement.',
  },
  one_leg_l_sit: {
    setup: 'Comme le L-sit groupé, mains sur deux chaises stables ou au sol.',
    steps: [
      'Décolle, épaules basses.',
      'Tends une jambe à l’horizontale, l’autre reste groupée.',
      'Tiens le temps visé. Change de jambe tendue à chaque série.',
    ],
    breathing: 'Respire calmement, sans bloquer.',
    mistakes: ['La jambe tendue tombe sous l’horizontale.', 'Épaules qui remontent.'],
    safety: 'Chaises stables uniquement.',
  },
  full_l_sit: {
    setup: 'Mains sur deux chaises stables ou au sol à côté des hanches.',
    steps: [
      'Pousse, bras tendus, épaules basses.',
      'Décolle et tends les deux jambes à l’horizontale, pointes de pieds tendues.',
      'Tiens le temps visé.',
    ],
    breathing: 'Respire calmement, sans bloquer.',
    mistakes: ['Genoux pliés.', 'Jambes sous l’horizontale.'],
    safety: 'Chaises stables uniquement.',
  },
  // --- Figures: front lever ------------------------------------------------------
  tuck_front_lever: {
    setup: 'Suspendu à la barre, prise paumes vers l’avant largeur d’épaules, bras tendus.',
    steps: [
      'Groupe les genoux contre la poitrine.',
      'Bras tendus, tire la barre vers tes hanches : le dos monte jusqu’à l’horizontale.',
      'Tiens le temps visé, puis redescends en contrôle.',
    ],
    breathing: 'Respire calmement, sans bloquer.',
    mistakes: ['Plier les bras.', 'Dos rond et hanches qui tombent.'],
    safety: 'Exigeant pour les coudes et les épaules : échauffe-les et arrête à la moindre douleur articulaire.',
  },
  advanced_tuck_front_lever: {
    setup: 'Comme le front lever groupé, à la barre bras tendus.',
    steps: [
      'Monte à l’horizontale genoux groupés.',
      'Ouvre les hanches : dos plat, cuisses écartées de la poitrine, genoux toujours pliés.',
      'Tiens le temps visé.',
    ],
    breathing: 'Respire calmement, sans bloquer.',
    mistakes: ['Dos qui s’arrondit.', 'Bras qui plient.'],
    safety: 'Arrête à la moindre douleur aux coudes ou aux épaules.',
  },
  one_leg_front_lever: {
    setup: 'Suspendu à la barre, bras tendus.',
    steps: [
      'Monte à l’horizontale, une jambe tendue, l’autre groupée.',
      'Corps horizontal, bras tendus.',
      'Tiens le temps visé. Change de jambe tendue à chaque série.',
    ],
    breathing: 'Respire calmement, sans bloquer.',
    mistakes: ['Hanches qui tombent sous l’horizontale.', 'Bras pliés.'],
    safety: 'Arrête à la moindre douleur aux coudes ou aux épaules.',
  },
  straddle_front_lever: {
    setup: 'Suspendu à la barre, bras tendus.',
    steps: [
      'Monte à l’horizontale, jambes tendues et largement écartées.',
      'Corps horizontal de la tête aux pieds, bras tendus.',
      'Tiens le temps visé.',
    ],
    breathing: 'Respire calmement, sans bloquer.',
    mistakes: ['Hanches qui cassent.', 'Bras pliés.'],
    safety: 'Arrête à la moindre douleur aux coudes ou aux épaules.',
  },
  // --- Haltères ------------------------------------------------------------------
  overhead_press: {
    setup: 'Debout, pieds largeur de bassin, un haltère dans chaque main à hauteur d’épaules, paumes vers l’avant ou face à face.',
    steps: [
      'Serre fessiers et abdos : le bas du dos ne se creuse pas.',
      'Pousse les haltères au-dessus de la tête jusqu’aux bras tendus.',
      'Redescends en contrôle à hauteur d’épaules.',
    ],
    breathing: 'Souffle en poussant, inspire en redescendant.',
    mistakes: ['Se cambrer pour finir la poussée.', 'Prendre de l’élan avec les jambes.'],
  },
  dumbbell_row: {
    setup: 'Une main et un genou sur un banc ou une chaise solide, dos plat parallèle au sol. L’haltère dans l’autre main, bras tendu.',
    steps: [
      'Tire l’haltère vers la hanche, coude près du corps.',
      'Serre l’omoplate en haut, sans tourner le buste.',
      'Redescends en contrôle jusqu’au bras tendu.',
      'Fais toutes les répétitions d’un côté, puis change.',
    ],
    breathing: 'Souffle en tirant, inspire en redescendant.',
    mistakes: ['Tourner le buste pour monter l’haltère.', 'Dos rond.'],
  },
  goblet_squat: {
    setup: 'Debout, pieds largeur d’épaules, pointes légèrement ouvertes. Un haltère tenu verticalement contre la poitrine, à deux mains.',
    steps: [
      'Descends en envoyant les hanches vers l’arrière, buste droit, coudes entre les genoux.',
      'Garde les genoux dans l’axe des pieds et les talons au sol.',
      'Remonte en poussant dans tout le pied.',
    ],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Haltère qui s’éloigne de la poitrine.', 'Genoux qui rentrent.', 'Talons qui décollent.'],
  },
  dumbbell_rdl: {
    setup: 'Debout, pieds largeur de bassin, un haltère dans chaque main devant les cuisses. Genoux légèrement fléchis.',
    steps: [
      'Envoie les hanches loin vers l’arrière, dos plat, haltères qui glissent le long des jambes.',
      'Descends jusqu’à sentir l’étirement à l’arrière des cuisses, souvent sous les genoux.',
      'Remonte en poussant les hanches vers l’avant, fessiers serrés.',
    ],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Dos qui s’arrondit.', 'Plier les genoux comme un squat.', 'Haltères qui s’éloignent des jambes.'],
    safety: 'Le dos reste plat : arrête la descente là où il commence à s’arrondir, même si c’est haut.',
  },
  floor_press: {
    setup: 'Sur le dos, genoux pliés, un haltère dans chaque main, bras tendus au-dessus de la poitrine.',
    steps: [
      'Descends les haltères, coudes à 45° du corps.',
      'Arrête quand le haut des bras touche le sol, sans rebondir.',
      'Pousse jusqu’aux bras tendus.',
    ],
    breathing: 'Inspire en descendant, souffle en poussant.',
    mistakes: ['Coudes à 90° du corps.', 'Rebondir sur le sol.'],
  },
  reverse_lunge: {
    setup: 'Debout, un haltère dans chaque main le long du corps, pieds largeur de bassin.',
    steps: [
      'Fais un grand pas en arrière.',
      'Descends jusqu’à ce que le genou arrière frôle le sol, buste droit.',
      'Pousse sur le talon avant pour revenir debout.',
      'Alterne, ou fais toutes les répétitions d’une jambe puis change. Compte par jambe.',
    ],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Pas trop court.', 'Genou avant qui rentre vers l’intérieur.'],
  },
  biceps_curl: {
    setup: 'Debout, un haltère dans chaque main, bras tendus, paumes vers l’avant, coudes contre le corps.',
    steps: [
      'Plie les coudes pour monter les haltères vers les épaules.',
      'Les coudes restent collés au corps et immobiles.',
      'Redescends lentement jusqu’aux bras tendus.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Balancer le buste.', 'Coudes qui avancent.', 'Descente trop rapide.'],
  },
  lateral_raise: {
    setup: 'Debout, un haltère dans chaque main le long du corps, coudes légèrement fléchis.',
    steps: [
      'Monte les bras sur les côtés jusqu’à hauteur d’épaules, pas plus.',
      'Mène avec les coudes, sans hausser les épaules.',
      'Redescends lentement.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Monter trop haut.', 'Prendre de l’élan.', 'Charge trop lourde : c’est un petit muscle.'],
  },
  triceps_extension: {
    setup: 'Debout ou assis, un haltère tenu à deux mains au-dessus de la tête, bras tendus.',
    steps: [
      'Plie les coudes pour descendre l’haltère derrière la tête, coudes pointés vers le plafond.',
      'Descends en contrôle, sans écarter les coudes.',
      'Tends les bras pour remonter.',
    ],
    breathing: 'Inspire en descendant, souffle en tendant.',
    mistakes: ['Coudes qui s’écartent.', 'Dos qui se cambre.'],
    safety: 'Tiens l’haltère fermement : il passe au-dessus de ta tête.',
  },
  // --- Échauffement -------------------------------------------------------------
  march_jacks: {
    setup: 'Debout, un peu d’espace autour de toi.',
    steps: [
      'Commence par une marche sur place en montant les genoux.',
      'Accélère progressivement, ou passe aux jumping jacks si tes genoux et ton sol le permettent.',
      'Continue 1 à 2 minutes, jusqu’à te sentir réchauffé.',
    ],
    breathing: 'Respire librement : tu dois pouvoir parler.',
    mistakes: ['Partir trop vite : c’est un échauffement, pas une série.'],
  },
  arm_circles: {
    setup: 'Debout, bras tendus sur les côtés à hauteur d’épaules.',
    steps: ['Fais 10 cercles vers l’avant, petits puis de plus en plus grands.', 'Puis 10 cercles vers l’arrière.'],
    mistakes: ['Hausser les épaules.', 'Aller vite et par à-coups.'],
  },
  scap_pushup: {
    setup: 'En position de pompe bras tendus (ou genoux au sol).',
    steps: [
      'Sans plier les coudes, laisse la poitrine descendre entre les épaules : les omoplates se rapprochent.',
      'Pousse le sol pour écarter les omoplates : le haut du dos s’arrondit légèrement.',
      'Fais 10 répétitions lentes.',
    ],
    mistakes: ['Plier les bras.', 'Bassin qui s’affaisse.'],
  },
  wrist_circles: {
    setup: 'Debout ou à genoux.',
    steps: [
      'Doigts entrelacés, fais 10 rotations des poignets dans chaque sens.',
      'À quatre pattes, mains au sol doigts vers l’avant, balance doucement le poids vers l’avant 20 s.',
      'Puis mains retournées, doigts vers les genoux, 20 s en reculant doucement.',
    ],
    mistakes: ['Forcer l’appui : la tension doit rester confortable.'],
  },
  hip_circles: {
    setup: 'Debout, pieds largeur d’épaules, mains sur les hanches.',
    steps: ['Dessine de grands cercles avec le bassin, 10 dans un sens.', 'Puis 10 dans l’autre sens.'],
    mistakes: ['Bouger les épaules au lieu du bassin.'],
  },
  bodyweight_squat_slow: {
    setup: 'Debout, pieds largeur d’épaules, bras devant toi.',
    steps: ['Descends en 3 secondes, aussi bas que confortable.', 'Remonte normalement. Fais 10 répétitions.'],
    mistakes: ['Talons qui décollent.', 'Aller chercher l’amplitude maximale à froid.'],
  },
  glute_bridge_warmup: {
    setup: 'Sur le dos, genoux pliés, pieds à plat largeur de bassin.',
    steps: ['Monte le bassin en serrant les fessiers.', 'Tiens 2 secondes en haut, redescends. Fais 10 répétitions.'],
    mistakes: ['Creuser le bas du dos au lieu de serrer les fessiers.'],
  },
  // --- Jambes sans matériel (D-58) ---
  assisted_half_side_lunge: {
    setup: 'Debout, pieds très écartés, une main sur un support stable devant toi.',
    steps: ['Plie une jambe en reculant les hanches, l’autre reste tendue.', 'Arrête-toi à mi-hauteur, puis pousse dans le pied pour remonter.', 'Fais toutes les répétitions d’un côté, puis change.'],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Genou qui rentre vers l’intérieur.', 'Talon qui décolle.', 'Tirer sur le support au lieu de pousser dans la jambe.'],
  },
  side_lunge_full: {
    setup: 'Debout, pieds joints, de la place sur les côtés.',
    steps: ['Fais un grand pas de côté et plie cette jambe en reculant les hanches.', 'L’autre jambe reste tendue, pied à plat.', 'Pousse dans le pied pour revenir debout.'],
    breathing: 'Inspire en descendant, souffle en revenant.',
    mistakes: ['Pas trop court.', 'Genou qui rentre vers l’intérieur.', 'Dos qui s’arrondit.'],
  },
  assisted_cossack_squat: {
    setup: 'Pieds très écartés, les deux mains sur un support stable devant toi.',
    steps: ['Descends aussi bas que confortable sur une jambe, talon au sol.', 'L’autre jambe reste tendue, orteils vers le haut.', 'Remonte en poussant dans le pied, en t’aidant le moins possible des bras.'],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Talon qui décolle.', 'Forcer l’étirement de la jambe tendue.', 'Se laisser tomber en bas.'],
    safety: 'Arrête la descente avant toute douleur au genou ou à l’aine.',
  },
  cossack_squat: {
    setup: 'Pieds très écartés, bras devant toi pour l’équilibre.',
    steps: ['Descends lentement sur une jambe, talon au sol, buste aussi droit que possible.', 'L’autre jambe reste tendue, orteils vers le haut.', 'Pousse dans le pied pour remonter.'],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Talon qui décolle.', 'Rebondir en bas.', 'Genou qui rentre vers l’intérieur.'],
    safety: 'Arrête la descente avant toute douleur au genou ou à l’aine.',
  },
  clamshell: {
    setup: 'Allongé sur le côté, genoux pliés, pieds l’un sur l’autre, tête posée sur le bras.',
    steps: ['Garde les pieds collés et ouvre le genou du dessus.', 'Tiens 1 seconde en haut, redescends lentement.', 'Fais toutes les répétitions, puis change de côté.'],
    mistakes: ['Bassin qui roule vers l’arrière.', 'Aller vite.'],
  },
  side_lying_leg_raise: {
    setup: 'Allongé sur le côté, jambe du dessous pliée, jambe du dessus tendue dans l’axe du corps.',
    steps: ['Monte la jambe du dessus, talon en premier, orteils vers l’avant.', 'Tiens 1 seconde, redescends sans la poser.'],
    mistakes: ['Jambe qui part vers l’avant.', 'Orteils tournés vers le plafond.', 'Monter trop haut en basculant le bassin.'],
  },
  knee_side_plank_leg_raise: {
    setup: 'Sur le côté, avant-bras au sol sous l’épaule, genou du dessous plié au sol, jambe du dessus tendue.',
    steps: ['Monte le bassin : épaule, hanche et genou alignés.', 'Sans le laisser redescendre, lève et baisse la jambe du dessus.', 'Fais toutes les répétitions, puis change de côté.'],
    breathing: 'Continue à respirer, sans bloquer.',
    mistakes: ['Bassin qui descend.', 'Épaule tassée vers l’oreille.', 'Buste qui tourne vers le sol.'],
  },
  side_plank_leg_raise: {
    setup: 'En planche latérale, avant-bras au sol sous l’épaule, jambes tendues, pieds l’un sur l’autre.',
    steps: ['Corps aligné de la tête aux pieds, bassin haut.', 'Lève et baisse la jambe du dessus sans bouger le reste.', 'Fais toutes les répétitions, puis change de côté.'],
    breathing: 'Continue à respirer, sans bloquer.',
    mistakes: ['Bassin qui descend.', 'Épaule tassée vers l’oreille.', 'Donner de l’élan à la jambe.'],
  },
  floor_calf_raise: {
    setup: 'Debout face à un mur, une main posée dessus, pieds largeur de bassin.',
    steps: ['Monte le plus haut possible sur la pointe des pieds.', 'Tiens 1 seconde, redescends en 2 secondes.'],
    mistakes: ['Rebondir en bas.', 'Chevilles qui partent vers l’extérieur.'],
  },
  step_calf_raise: {
    setup: 'Avant des pieds sur une marche, talons dans le vide, une main sur la rampe ou le mur.',
    steps: ['Descends les talons plus bas que la marche, sans forcer.', 'Monte le plus haut possible, tiens 1 seconde.'],
    mistakes: ['Rebondir en bas.', 'Raccourcir le mouvement.'],
    safety: 'Marche fixe et sèche, une main toujours sur un appui. Choisis la première marche de l’escalier.',
  },
  single_leg_floor_calf_raise: {
    setup: 'Debout sur une jambe face à un mur, une main posée dessus.',
    steps: ['Monte le plus haut possible sur la pointe du pied.', 'Tiens 1 seconde, redescends en 2 secondes.', 'Fais toutes les répétitions, puis change de jambe.'],
    mistakes: ['S’aider du bras.', 'Cheville qui part vers l’extérieur.'],
  },
  single_leg_step_calf_raise: {
    setup: 'Avant d’un pied sur une marche, talon dans le vide, l’autre pied décollé, une main sur la rampe ou le mur.',
    steps: ['Descends le talon plus bas que la marche, sans forcer.', 'Monte le plus haut possible, tiens 1 seconde.', 'Fais toutes les répétitions, puis change de jambe.'],
    mistakes: ['Rebondir en bas.', 'Raccourcir le mouvement quand ça devient dur.'],
    safety: 'Marche fixe et sèche, une main toujours sur un appui. Choisis la première marche de l’escalier.',
  },
  one_leg_balance: {
    setup: 'Debout à côté d’un mur ou d’une chaise stable, une main juste au-dessus de l’appui.',
    steps: ['Décolle un pied de quelques centimètres et regarde un point fixe.', 'Tiens 20 à 30 secondes, puis change de pied.'],
    mistakes: ['S’éloigner de l’appui.', 'Bloquer le genou de la jambe au sol.'],
    safety: 'Garde toujours un appui à portée de main. Repose le pied dès que tu perds l’équilibre.',
  },
  // --- Retour au calme ------------------------------------------------------------
  breathing: {
    setup: 'Allongé sur le dos, genoux pliés ou jambes tendues, une main sur le ventre.',
    steps: [
      'Inspire par le nez en gonflant doucement le ventre, environ 4 secondes.',
      'Souffle lentement par la bouche, environ 6 secondes.',
      'Continue 1 minute.',
    ],
    mistakes: ['Forcer l’inspiration.'],
  },
  chest_stretch: {
    setup: 'Debout à côté d’un mur, avant-bras posé contre le mur, coude à hauteur d’épaule.',
    steps: [
      'Tourne doucement le buste à l’opposé du mur jusqu’à sentir l’étirement dans la poitrine.',
      'Tiens 30 secondes, puis change de côté.',
    ],
    breathing: 'Respire lentement, relâche à l’expiration.',
    mistakes: ['Forcer jusqu’à la douleur.', 'Hausser l’épaule.'],
  },
  lat_stretch: {
    setup: 'À genoux, fesses vers les talons.',
    steps: [
      'Penche le buste vers l’avant et allonge les bras loin devant toi, front vers le sol.',
      'Laisse le dos s’étirer, tiens 45 secondes.',
    ],
    breathing: 'Respire lentement par le ventre.',
    mistakes: ['Garder les fesses en l’air.'],
    safety: 'Si les genoux sont sensibles, glisse un coussin entre les fesses et les talons.',
  },
  hip_flexor_stretch: {
    setup: 'En fente basse : un genou au sol (sur un coussin), l’autre pied devant, genou plié à 90°.',
    steps: [
      'Serre le fessier de la jambe arrière et avance doucement le bassin.',
      'Tu sens l’étirement à l’avant de la hanche arrière. Tiens 30 secondes.',
      'Change de côté.',
    ],
    breathing: 'Respire lentement, relâche à l’expiration.',
    mistakes: ['Cambrer le bas du dos au lieu d’avancer le bassin.'],
  },
  hamstring_stretch: {
    setup: 'Assis, une jambe tendue devant toi, l’autre pliée, pied contre la cuisse.',
    steps: [
      'Penche-toi vers l’avant depuis les hanches, dos droit.',
      'Arrête quand tu sens l’étirement à l’arrière de la cuisse. Tiens 30 secondes.',
      'Change de côté.',
    ],
    breathing: 'Respire lentement, relâche à l’expiration.',
    mistakes: ['Arrondir le dos pour aller plus loin.', 'Donner des à-coups.'],
  },

  // --- Optional accessories, lot 2 (D-29) ------------------------------------------
  // Kettlebell: one bell, the movement progresses, not the load.
  kb_deadlift: {
    setup: 'Choisis une kettlebell que tu soulèves sans effort 12 fois. Pieds largeur de hanches, kettlebell au sol entre les pieds, au niveau des chevilles.',
    steps: [
      'Pousse les hanches vers l’arrière, genoux légèrement fléchis, dos plat, jusqu’à saisir la poignée à deux mains.',
      'Épaules basses, bras tendus : ce sont les bras d’une grue, ils ne tirent pas.',
      'Pousse le sol avec les pieds et avance les hanches pour te redresser, fessiers serrés en haut.',
      'Redescends en renvoyant les hanches vers l’arrière, la kettlebell frôle les jambes.',
    ],
    breathing: 'Inspire et gaine en bas, souffle en te redressant.',
    mistakes: ['Arrondir le dos pour aller chercher la kettlebell.', 'Plier les genoux comme un squat au lieu de reculer les hanches.', 'Se pencher en arrière en haut.'],
    safety: 'C’est la base du swing : maîtrise-le avant de passer au barreau suivant. Une douleur dans le bas du dos arrête la série.',
  },
  kb_two_hand_swing: {
    setup: 'Kettlebell posée un pas devant toi. Pieds un peu plus larges que les hanches. Vérifie que personne ni rien n’est devant ou derrière toi.',
    steps: [
      'Hanches en arrière, dos plat, saisis la poignée à deux mains et bascule la kettlebell entre tes jambes, haut entre les cuisses.',
      'Avance les hanches d’un coup sec, fessiers serrés : c’est cette poussée qui fait monter la kettlebell, pas les bras.',
      'La kettlebell monte jusqu’à hauteur de poitrine, bras tendus et détendus, corps droit comme une planche debout.',
      'Laisse-la redescendre ; au dernier moment, renvoie les hanches en arrière pour l’accompagner entre les jambes.',
      'Pour finir, laisse-la ralentir et repose-la devant toi, dos plat.',
    ],
    breathing: 'Souffle fort et court quand les hanches avancent, inspire quand la kettlebell redescend.',
    mistakes: ['Faire un squat au lieu d’envoyer les hanches vers l’arrière : genoux qui avancent, hanches qui descendent.', 'Lever la kettlebell avec les bras ou les épaules.', 'Se cambrer en arrière en haut du mouvement.', 'Kettlebell qui passe sous les genoux au lieu de rester haute entre les cuisses.'],
    safety: 'Mouvement technique : la première séance, reste léger et arrête à la moindre gêne dans le bas du dos. Ne lâche jamais la poignée, et garde de l’espace libre autour de toi.',
  },
  kb_one_hand_swing: {
    setup: 'Comme le swing à deux mains, mais une seule main sur le centre de la poignée. L’autre bras libre, il suit le mouvement.',
    steps: [
      'Bascule la kettlebell entre les jambes, dos plat, épaule du bras de travail tirée vers l’arrière et vers le bas.',
      'Avance les hanches d’un coup sec : la kettlebell monte jusqu’à hauteur de poitrine.',
      'Garde le buste face à l’avant : la kettlebell essaie de te faire tourner, tes abdos l’en empêchent.',
      'Fais toutes les répétitions d’un côté, puis change de main.',
    ],
    breathing: 'Souffle court quand les hanches avancent, inspire à la descente.',
    mistakes: ['Épaule qui remonte vers l’oreille.', 'Buste qui pivote vers la kettlebell.', 'Bras qui tire au lieu des hanches.'],
    safety: 'Ne passe à une main qu’avec un swing à deux mains solide. Si la prise faiblit, repose la kettlebell au lieu de finir la série.',
  },
  kb_goblet_squat: {
    setup: 'Tiens la kettlebell par les cornes (les côtés de la poignée), contre le haut de la poitrine, coudes vers le bas. Pieds largeur d’épaules, pointes légèrement ouvertes.',
    steps: [
      'Descends en écartant les genoux dans l’axe des pieds, buste droit, kettlebell collée à toi.',
      'Descends aussi bas que tu peux en gardant les talons au sol et le dos droit.',
      'Pousse le sol pour remonter jusqu’aux jambes tendues.',
    ],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Talons qui décollent.', 'Genoux qui rentrent vers l’intérieur.', 'Kettlebell qui s’éloigne de la poitrine et tire le buste vers l’avant.'],
  },
  kb_pause_goblet_squat: {
    setup: 'Même position que le squat gobelet, kettlebell contre la poitrine.',
    steps: [
      'Descends en contrôle jusqu’en bas du squat.',
      'Tiens 3 secondes en bas, sans t’affaisser : dos droit, genoux ouverts, tension dans les jambes.',
      'Remonte en poussant fort dans le sol.',
    ],
    breathing: 'Inspire en descendant, respire calmement pendant la pause, souffle en remontant.',
    mistakes: ['Se relâcher en bas et s’asseoir sur les talons.', 'Écourter la pause.'],
  },
  kb_goblet_lunge: {
    setup: 'Debout, kettlebell par les cornes contre la poitrine, pieds largeur de hanches.',
    steps: [
      'Fais un grand pas en arrière et descends jusqu’à ce que le genou arrière frôle le sol.',
      'Le genou avant reste au-dessus de la cheville, le buste reste droit.',
      'Pousse sur le pied avant pour revenir debout.',
      'Fais toutes les répétitions d’une jambe, puis change.',
    ],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Pas trop court : le genou avant dépasse loin devant les orteils.', 'Buste qui se penche vers l’avant.', 'Genou arrière qui tape le sol.'],
    safety: 'Si l’équilibre est précaire, fais-les près d’un mur pour pouvoir t’y rattraper.',
  },

  // Swiss ball
  ball_plank: {
    setup: 'À genoux derrière le ballon, pose les avant-bras dessus, coudes sous les épaules. Puis tends les jambes, pieds écartés pour la stabilité.',
    steps: [
      'Aligne talons, hanches et épaules, fessiers et abdos serrés.',
      'Garde le ballon immobile : c’est tout l’exercice.',
      'Tiens la durée en respirant, puis repose les genoux au sol.',
    ],
    breathing: 'Respire calmement sans relâcher le ventre.',
    mistakes: ['Bassin qui s’affaisse ou fesses en l’air.', 'Pieds serrés au début : écarte-les, tu les rapprocheras plus tard.'],
    safety: 'Choisis un ballon bien gonflé et un sol qui n’est pas glissant.',
  },
  ball_rollout: {
    setup: 'À genoux sur un tapis, ballon devant toi, avant-bras ou poings posés dessus.',
    steps: [
      'Gaine le ventre et serre les fessiers : ton corps forme une ligne des genoux aux épaules.',
      'Roule le ballon vers l’avant en avançant hanches et bras en même temps.',
      'Va aussi loin que tu peux sans que le bas du dos se creuse.',
      'Ramène le ballon en contractant les abdos, jusqu’au départ.',
    ],
    breathing: 'Inspire en partant, souffle en revenant.',
    mistakes: ['Bas du dos qui se creuse en fin de course.', 'Fesses qui restent en arrière pendant que seuls les bras avancent.'],
    safety: 'La moindre gêne dans le bas du dos signale que tu vas trop loin : raccourcis l’amplitude.',
  },
  ball_stir_the_pot: {
    setup: 'En planche avant-bras sur le ballon, comme pour la planche sur ballon, pieds écartés.',
    steps: [
      'Dessine de petits cercles avec les avant-bras, comme si tu touillais une marmite.',
      'Le reste du corps ne bouge pas : bassin immobile, dos plat.',
      'Fais les répétitions dans un sens, puis autant dans l’autre.',
    ],
    breathing: 'Respire régulièrement, sans bloquer.',
    mistakes: ['Cercles trop grands qui font bouger le bassin.', 'Fesses qui remontent pour se soulager.'],
    safety: 'Ballon bien gonflé, sol non glissant.',
  },
  ball_bridge: {
    setup: 'Allongé sur le dos, bras le long du corps, paumes au sol. Talons posés sur le dessus du ballon, jambes tendues.',
    steps: [
      'Serre les fessiers et monte le bassin jusqu’à aligner épaules, hanches et talons.',
      'Tiens 2 secondes en haut sans laisser le ballon rouler.',
      'Redescends le bassin lentement.',
    ],
    breathing: 'Souffle en montant, inspire en redescendant.',
    mistakes: ['Cambrer le bas du dos au lieu de serrer les fessiers.', 'Appuyer fort sur la nuque.'],
  },
  ball_leg_curl: {
    setup: 'Comme le pont sur ballon : sur le dos, talons sur le ballon, bassin monté.',
    steps: [
      'Bassin haut, ramène le ballon vers tes fesses en pliant les genoux.',
      'Arrête quand les pieds sont à plat sur le ballon, bassin toujours haut.',
      'Repousse le ballon lentement jusqu’aux jambes tendues, sans laisser tomber le bassin.',
    ],
    breathing: 'Souffle en ramenant, inspire en repoussant.',
    mistakes: ['Bassin qui retombe pendant le mouvement.', 'Repousser le ballon trop vite.'],
    safety: 'Une crampe à l’arrière de la cuisse arrête la série : étire doucement et reprends plus tard.',
  },
  ball_single_leg_curl: {
    setup: 'Comme le leg curl sur ballon, mais un seul talon sur le ballon, l’autre jambe tendue vers le plafond.',
    steps: [
      'Monte le bassin et garde-le de niveau, sans pencher d’un côté.',
      'Ramène le ballon vers toi avec un seul talon, puis repousse-le lentement.',
      'Fais toutes les répétitions d’une jambe, puis change.',
    ],
    breathing: 'Souffle en ramenant, inspire en repoussant.',
    mistakes: ['Bassin qui bascule du côté de la jambe libre.', 'Ballon qui part sur le côté.'],
    safety: 'Une crampe à l’arrière de la cuisse arrête la série.',
  },

  // Ab wheel
  wheel_kneeling_partial: {
    setup: 'À genoux sur un tapis ou un coussin, roue au sol sous les épaules, bras tendus.',
    steps: [
      'Rentre le nombril et serre les fessiers : le dos reste plat.',
      'Roule vers l’avant jusqu’à mi-chemin environ, en avançant hanches et épaules ensemble.',
      'Reviens en contractant les abdos, sans plier les bras.',
    ],
    breathing: 'Inspire en partant, souffle en revenant.',
    mistakes: ['Bas du dos qui se creuse.', 'Fesses qui restent en arrière : seuls les bras avancent.', 'Revenir en tirant avec les bras.'],
    safety: 'Exercice exigeant pour le bas du dos : arrête à la moindre gêne, et commence avec très peu d’amplitude.',
  },
  wheel_kneeling: {
    setup: 'À genoux sur un tapis ou un coussin, roue sous les épaules, bras tendus.',
    steps: [
      'Gaine le ventre et serre les fessiers.',
      'Roule loin devant toi, jusqu’à ce que le corps soit presque à l’horizontale, sans creuser le dos.',
      'Reviens en contractant les abdos, bras tendus.',
    ],
    breathing: 'Inspire en partant, souffle en revenant.',
    mistakes: ['Dos creusé en fin de course.', 'Aller plus loin que ce que les abdos tiennent.'],
    safety: 'Arrête la série dès que tu ne peux plus garder le dos plat : les dernières répétitions mal faites chargent le bas du dos.',
  },
  wheel_standing_wall: {
    setup: 'Debout, pieds largeur de hanches, à environ un mètre cinquante d’un mur. Roue au sol devant tes pieds, jambes tendues ou à peine fléchies.',
    steps: [
      'Gaine le ventre fort, fessiers serrés.',
      'Roule vers le mur : le mur arrête la roue et limite l’amplitude.',
      'Reviens en contractant les abdos, sans plier les bras ni creuser le dos.',
      'Éloigne-toi du mur de quelques centimètres quand c’est facile.',
    ],
    breathing: 'Inspire en partant, souffle en revenant.',
    mistakes: ['Se placer trop loin du mur trop tôt.', 'Bas du dos qui se creuse.'],
    safety: 'Barreau avancé : n’y viens qu’avec des rollouts à genoux complets faciles. Une gêne dans le bas du dos arrête la série.',
  },

  // Rings or suspension straps
  ring_row_incline: {
    setup: 'Anneaux ou sangles accrochés à un point solide (barre, poutre, porte prévue pour), poignées à hauteur de taille. Saisis-les et recule les pieds : corps incliné, presque debout.',
    steps: [
      'Bras tendus, corps gainé des talons à la tête.',
      'Tire la poitrine vers les mains, coudes près du corps, omoplates serrées.',
      'Redescends en contrôle jusqu’aux bras tendus.',
      'Pour rendre plus dur, avance les pieds vers le point d’ancrage.',
    ],
    breathing: 'Souffle en tirant, inspire en redescendant.',
    mistakes: ['Bassin qui casse vers l’arrière.', 'Épaules qui montent vers les oreilles.', 'Demi-amplitude.'],
    safety: 'Vérifie l’ancrage et les sangles avant chaque séance. Une porte ne convient qu’avec un système prévu pour, ouvert du côté opposé à toi.',
  },
  ring_row_horizontal: {
    setup: 'Anneaux bas, à environ un mètre du sol. Sous les anneaux, saisis-les bras tendus, talons au sol, corps à l’horizontale ou presque.',
    steps: [
      'Gaine le corps comme une planche.',
      'Tire la poitrine jusqu’aux mains, coudes près du corps.',
      'Redescends lentement jusqu’aux bras tendus.',
    ],
    breathing: 'Souffle en tirant, inspire en redescendant.',
    mistakes: ['Fesses qui tombent.', 'Tirer le menton vers l’avant au lieu de la poitrine.'],
    safety: 'Vérifie l’ancrage et les sangles avant chaque séance.',
  },
  ring_row_elevated: {
    setup: 'Comme le rowing horizontal, mais les pieds sur une chaise stable : le corps est à l’horizontale.',
    steps: [
      'Corps gainé, bras tendus.',
      'Tire la poitrine jusqu’aux mains, coudes près du corps.',
      'Redescends lentement.',
    ],
    breathing: 'Souffle en tirant, inspire en redescendant.',
    mistakes: ['Bassin qui s’affaisse.', 'Mouvement qui s’arrête avant que la poitrine atteigne les mains.'],
    safety: 'Chaise stable qui ne glisse pas, ancrage vérifié.',
  },
  ring_archer_row: {
    setup: 'Position du rowing horizontal, un anneau dans chaque main.',
    steps: [
      'Tire vers une main : ce bras plie, l’autre reste tendu sur le côté et aide peu.',
      'Redescends lentement.',
      'Fais toutes les répétitions d’un côté, puis change.',
    ],
    breathing: 'Souffle en tirant, inspire en redescendant.',
    mistakes: ['Plier aussi le bras qui doit rester tendu.', 'Corps qui tourne.'],
    safety: 'Ancrage vérifié avant chaque séance.',
  },

  // Jump rope, in timed intervals
  rope_basic: {
    setup: 'Corde réglée : un pied dessus, les poignées arrivent aux aisselles. Chaussures et sol amortissant (pas de carrelage sur béton si possible).',
    steps: [
      'Coudes près du corps, ce sont les poignets qui font tourner la corde.',
      'Saute juste assez pour laisser passer la corde, sur l’avant du pied, genoux souples.',
      'Si tu te prends les pieds, repars aussitôt : le chrono continue.',
    ],
    breathing: 'Respire régulièrement, sans bloquer.',
    mistakes: ['Sauter trop haut.', 'Tourner la corde avec les bras entiers.', 'Atterrir sur les talons.'],
    safety: 'Mollets et tendons d’Achille travaillent beaucoup : une douleur au talon ou au tibia arrête la séance de corde.',
  },
  rope_alternate: {
    setup: 'Même réglage de corde, même sol amortissant.',
    steps: [
      'Fais passer la corde sous un pied puis sous l’autre, comme en courant sur place.',
      'Petits pas, sur l’avant du pied, rythme régulier.',
      'Les poignets font tout le travail, coudes près du corps.',
    ],
    breathing: 'Respire régulièrement.',
    mistakes: ['Monter les genoux trop haut.', 'Accélérer au point de perdre le rythme.'],
    safety: 'Une douleur au talon ou au tibia arrête la séance de corde.',
  },
  rope_double_under: {
    setup: 'Même réglage de corde. Une corde légère et rapide aide beaucoup.',
    steps: [
      'Enchaîne quelques sauts simples pour prendre le rythme.',
      'Saute un peu plus haut et accélère les poignets : la corde passe deux fois sous les pieds.',
      'Enchaîne dès que tu peux ; quand ça casse, repars en sauts simples puis retente.',
    ],
    breathing: 'Respire régulièrement, sans retenir ton souffle pendant les doubles.',
    mistakes: ['Plier les jambes vers l’arrière pour gagner du temps.', 'Tourner avec les bras au lieu des poignets.'],
    safety: 'Très exigeant pour les mollets : commence par des séries courtes. Une douleur au talon ou au tibia arrête la séance de corde.',
  },

  // --- Upper body without equipment (D-49) -------------------------------------------
  // Dos au sol
  floor_elbow_press: {
    setup: 'Allongé sur le dos, genoux pliés, pieds à plat. Coudes au sol, un peu écartés du corps, pliés à 90°, mains vers le plafond.',
    steps: [
      'Enfonce les coudes dans le sol en serrant les omoplates.',
      'Décolle le haut du dos de quelques centimètres, bassin posé.',
      'Tiens 2 secondes, puis redescends doucement.',
    ],
    breathing: 'Souffle en montant, inspire en redescendant.',
    mistakes: ['Monter en faisant un crunch : ce sont les coudes qui poussent, pas les abdos.', 'Tirer la tête vers l’avant.'],
  },
  prone_w_raise: {
    setup: 'Allongé sur le ventre, front près du sol. Bras écartés, coudes pliés et ramenés vers les côtes : bras et buste dessinent un W.',
    steps: [
      'Rapproche les omoplates, puis décolle ensemble les mains et les coudes.',
      'Tiens 2 secondes en haut, nuque longue.',
      'Repose les bras en contrôle.',
    ],
    breathing: 'Souffle en montant, inspire en redescendant.',
    mistakes: ['Relever la tête et cambrer le bas du dos pour monter plus haut.', 'Hausser les épaules vers les oreilles.'],
  },
  reverse_snow_angel: {
    setup: 'Allongé sur le ventre, front près du sol, bras tendus au-dessus de la tête, mains décollées.',
    steps: [
      'Fais glisser les bras dans l’air, en arc de cercle, jusqu’aux hanches.',
      'Serre les omoplates en fin de mouvement.',
      'Reviens au-dessus de la tête par le même chemin, sans poser les mains.',
    ],
    breathing: 'Souffle en ramenant les bras aux hanches, inspire en revenant.',
    mistakes: ['Aller vite pour s’aider de l’élan.', 'Bas du dos très cambré.', 'Plier les coudes pour raccourcir le mouvement.'],
    safety: 'Si une épaule pince bras au-dessus de la tête, réduis l’arc à la zone sans douleur.',
  },
  sliding_floor_pull: {
    setup: 'Sur un sol lisse, allongé sur le ventre, une serviette sous le bassin et les cuisses. Bras devant toi, avant-bras et paumes à plat.',
    steps: [
      'Appuie les avant-bras dans le sol : ils ne bougent plus.',
      'Tire ton corps vers l’avant jusqu’à amener les épaules près des coudes.',
      'Repousse le sol pour revenir bras allongés, en contrôle.',
    ],
    breathing: 'Souffle en tirant, inspire en revenant.',
    mistakes: ['Pousser avec les pieds.', 'Laisser glisser les mains au lieu de tirer le corps.', 'Hausser les épaules.'],
    safety: 'Carrelage ou parquet propre, sans écharde ni joint saillant. Range la serviette ensuite : elle fait glisser.',
  },

  // Triceps au poids du corps
  wall_triceps_extension: {
    setup: 'Debout face à un mur, à un grand pas. Mains à plat sur le mur, un peu sous la hauteur des épaules, largeur d’épaules.',
    steps: [
      'Gaine le corps, des talons à la tête.',
      'Plie les coudes vers le bas pour approcher les avant-bras du mur.',
      'Pousse dans les paumes pour tendre les bras.',
    ],
    breathing: 'Inspire en pliant, souffle en poussant.',
    mistakes: ['Coudes qui s’écartent sur les côtés.', 'Fesses en arrière.'],
    safety: 'Chaussures ou pieds nus, jamais en chaussettes : les pieds peuvent glisser.',
  },
  table_triceps_extension: {
    setup: 'Mains sur le bord d’une table lourde ou d’un plan de travail, largeur d’épaules. Recule les pieds, corps aligné.',
    steps: [
      'Plie les coudes : la tête descend vers le bord, puis juste en dessous.',
      'Garde les coudes serrés, pointés vers le sol.',
      'Tends les bras pour revenir, sans casser les hanches.',
    ],
    breathing: 'Inspire en descendant, souffle en poussant.',
    mistakes: ['Coudes qui s’ouvrent : cela devient une pompe.', 'Bassin qui s’affaisse.'],
    safety: 'Le support ne doit ni glisser ni basculer : teste-le avant. Une douleur au coude arrête l’exercice.',
  },
  knee_triceps_extension: {
    setup: 'Genoux au sol, avant-bras posés et parallèles, mains à plat, coudes un peu en avant des épaules. Genoux, hanches et épaules alignés.',
    steps: [
      'Appuie dans les paumes et décolle les deux coudes ensemble.',
      'Tends les bras complètement.',
      'Redescends lentement jusqu’à frôler le sol avec les coudes.',
    ],
    breathing: 'Souffle en poussant, inspire en redescendant.',
    mistakes: ['Un coude qui part avant l’autre.', 'Fesses en l’air pour alléger le mouvement.', 'Se laisser tomber sur les coudes.'],
    safety: 'Une douleur au coude ou au poignet arrête l’exercice : reviens aux extensions sur table.',
  },
  floor_triceps_extension: {
    setup: 'En planche sur les avant-bras, mains à plat, coudes un peu en avant des épaules, jambes tendues.',
    steps: [
      'Gaine le corps, fessiers serrés.',
      'Appuie dans les paumes et décolle les deux coudes ensemble jusqu’aux bras tendus.',
      'Redescends lentement jusqu’à frôler le sol avec les coudes.',
    ],
    breathing: 'Souffle en poussant, inspire en redescendant.',
    mistakes: ['Monter un bras après l’autre.', 'Bassin qui s’affaisse ou qui monte.', 'Se laisser tomber sur les coudes.'],
    safety: 'Exigeant pour les coudes : une douleur arrête l’exercice, reviens sur les genoux.',
  },

  // Touches d'épaules
  bear_shoulder_tap: {
    setup: 'À quatre pattes, mains sous les épaules, genoux sous les hanches. Décolle les genoux de quelques centimètres.',
    steps: [
      'Repousse le sol, dos plat.',
      'Passe le poids sur une main et touche l’épaule opposée avec l’autre.',
      'Repose la main en douceur, puis change de côté.',
    ],
    breathing: 'Souffle à chaque touche, sans bloquer ta respiration.',
    mistakes: ['Bassin qui balance d’un côté à l’autre.', 'Aller vite au lieu de contrôler.'],
  },
  plank_shoulder_tap: {
    setup: 'En haut d’une pompe : bras tendus, mains sous les épaules, pieds plus écartés que le bassin.',
    steps: [
      'Serre fessiers et abdos.',
      'Décolle une main et touche l’épaule opposée, sans tourner le bassin.',
      'Repose la main en douceur, puis change de côté.',
    ],
    breathing: 'Souffle à chaque touche, sans bloquer ta respiration.',
    mistakes: ['Bassin qui tourne ou se balance : écarte plus les pieds.', 'Fesses en l’air.'],
  },
  elevated_shoulder_tap: {
    setup: 'Pieds sur une chaise stable ou un canapé, mains au sol sous les épaules, bras tendus, corps aligné.',
    steps: [
      'Repousse le sol pour garder les épaules solides.',
      'Décolle une main et touche l’épaule opposée, lentement.',
      'Repose la main en douceur, puis change de côté.',
    ],
    breathing: 'Souffle à chaque touche, sans bloquer ta respiration.',
    mistakes: ['Bas du dos qui se creuse.', 'Main qui claque au sol faute de contrôle.'],
    safety: 'Cale la chaise contre un mur pour qu’elle ne recule pas.',
  },

  // --- Added in S21 (D-66) ------------------------------------------------------
  bag_row_one_arm: {
    setup: 'Remplis le sac de livres ou de bouteilles d’eau, bien serrés, et ferme-le. Une bouteille d’un litre pèse 1 kg. Une main en appui sur une chaise calée contre un mur, buste penché, dos plat. L’autre main tient la poignée du haut, bras tendu.',
    steps: [
      'Tire le sac vers la hanche, coude près du corps.',
      'Serre l’omoplate en haut, sans tourner le buste.',
      'Redescends en contrôle jusqu’au bras tendu.',
      'Fais toutes les répétitions d’un côté, puis change.',
    ],
    breathing: 'Souffle en tirant, inspire en redescendant.',
    mistakes: ['Dos rond.', 'Tourner le buste pour monter le sac.', 'Sac trop léger : ajoute du poids quand tu finis tes séries sans effort.'],
    safety: 'Vérifie les coutures et la poignée avant de charger. Commence léger, 3 à 5 kg.',
  },
  bag_row_two_hands: {
    setup: 'Remplis le sac de livres ou de bouteilles d’eau, bien serrés, et ferme-le. Une bouteille d’un litre pèse 1 kg. Debout, pieds largeur de bassin, genoux fléchis. Penche le buste en reculant les hanches, dos plat. Tiens le sac à deux mains, bras tendus.',
    steps: [
      'Tire le sac vers le nombril, coudes près du corps.',
      'Serre les omoplates en haut.',
      'Redescends en contrôle, sans bouger le buste.',
    ],
    breathing: 'Souffle en tirant, inspire en redescendant.',
    mistakes: ['Dos rond.', 'Se redresser à chaque répétition.', 'Tirer avec les épaules vers les oreilles.'],
    safety: 'Dos qui s’arrondit ou qui tire ? Allège le sac, ou reviens à la version à un bras, main en appui.',
  },
  bag_row_pause: {
    setup: 'Même position que le rowing à deux mains : buste penché, dos plat, genoux fléchis, sac tenu à deux mains.',
    steps: [
      'Tire le sac vers le nombril.',
      'Tiens 2 secondes en haut, omoplates serrées.',
      'Redescends lentement jusqu’aux bras tendus.',
    ],
    breathing: 'Souffle en tirant, respire normalement pendant la pause.',
    mistakes: ['Raccourcir la pause au fil de la série.', 'Dos rond.'],
    safety: 'Dos qui s’arrondit ou qui tire ? Allège le sac.',
  },
  heels_far_bridge: {
    setup: 'Allongé sur le dos, talons au sol nettement plus loin que pour un pont fessier, genoux peu pliés, orteils levés.',
    steps: [
      'Appuie dans les talons, comme pour les ramener vers toi.',
      'Monte le bassin jusqu’à l’alignement épaules, hanches, genoux.',
      'Tiens 2 secondes, puis redescends lentement.',
    ],
    breathing: 'Souffle en montant, inspire en redescendant.',
    mistakes: ['Talons trop près : ce sont surtout les fessiers qui travaillent.', 'Creuser le bas du dos en haut.'],
    safety: 'Crampe derrière la cuisse ? Arrête, étire doucement, et rapproche un peu les talons.',
  },
  chair_heel_bridge: {
    setup: 'Cale une chaise solide contre un mur. Allongé sur le dos, talons sur l’assise, genoux pliés, bras au sol.',
    steps: [
      'Appuie dans les talons et tire-les vers toi.',
      'Monte le bassin jusqu’à l’alignement épaules, hanches, genoux.',
      'Redescends lentement, sans te reposer au sol.',
    ],
    breathing: 'Souffle en montant, inspire en redescendant.',
    mistakes: ['Pousser avec la nuque.', 'Creuser le bas du dos en haut.'],
    safety: 'La chaise doit toucher le mur : elle ne doit ni glisser ni basculer.',
  },
  single_leg_chair_heel_bridge: {
    setup: 'Même position que le pont talons sur une chaise, un seul talon sur l’assise, l’autre jambe levée.',
    steps: [
      'Appuie dans le talon posé et monte le bassin.',
      'Garde le bassin de niveau, sans qu’un côté tombe.',
      'Redescends lentement.',
      'Fais toutes les répétitions d’une jambe, puis change.',
    ],
    breathing: 'Souffle en montant, inspire en redescendant.',
    mistakes: ['Bassin qui tourne.', 'Prendre de l’élan avec la jambe libre.'],
    safety: 'La chaise doit toucher le mur : elle ne doit ni glisser ni basculer.',
  },
  eccentric_sliding_leg_curl: {
    setup: 'Sur un sol lisse, allongé sur le dos, talons sur une serviette, genoux pliés, bassin haut.',
    steps: [
      'Éloigne lentement les talons, en 4 secondes, bassin haut.',
      'Quand les jambes sont presque tendues, pose le bassin.',
      'Ramène les talons bassin au sol, puis remonte le bassin et recommence.',
    ],
    breathing: 'Souffle pendant la descente, inspire en revenant.',
    mistakes: ['Bassin qui tombe dès le départ.', 'Descente trop rapide.'],
    safety: 'Crampe derrière la cuisse ? Arrête, étire doucement, et raccourcis la glissade.',
  },
  bird_dog: {
    setup: 'À quatre pattes, mains sous les épaules, genoux sous les hanches, dos plat.',
    steps: [
      'Tends un bras devant toi et la jambe opposée derrière toi, à l’horizontale.',
      'Tiens 2 secondes, bassin immobile.',
      'Reviens en contrôle, puis change de côté.',
    ],
    breathing: 'Souffle en tendant, inspire en revenant.',
    mistakes: ['Bassin qui bascule d’un côté.', 'Lever la jambe trop haut, ce qui creuse le dos.'],
  },
  prone_back_extension: {
    setup: 'Allongé sur le ventre, bras le long du corps, paumes vers le sol, front vers le sol.',
    steps: [
      'Décolle la poitrine de quelques centimètres en serrant les fessiers.',
      'Tiens 2 secondes, regard vers le sol.',
      'Redescends en douceur.',
    ],
    breathing: 'Souffle en montant, inspire en redescendant.',
    mistakes: ['Lever la tête vers le plafond.', 'Monter trop haut ou par à-coups.'],
    safety: 'Arrête si tu sens un pincement dans le bas du dos.',
  },
  superman_hold: {
    setup: 'Allongé sur le ventre, bras tendus devant toi, jambes tendues, front vers le sol.',
    steps: [
      'Décolle en même temps bras, buste et jambes de quelques centimètres.',
      'Serre les fessiers, tiens 2 secondes.',
      'Redescends en douceur.',
    ],
    breathing: 'Souffle en montant, inspire en redescendant.',
    mistakes: ['Lever la tête vers le plafond : le regard reste vers le sol.', 'Monter par à-coups, trop haut.'],
    safety: 'Arrête si tu sens un pincement dans le bas du dos.',
  },
  bag_curl_two_hands: {
    setup: 'Remplis le sac de livres ou de bouteilles d’eau, bien serrés, et ferme-le. Debout, sac tenu à deux mains par les bretelles ou la poignée, bras tendus.',
    steps: [
      'Plie les coudes pour monter le sac vers la poitrine.',
      'Les coudes restent collés au corps et immobiles.',
      'Redescends lentement jusqu’aux bras tendus.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Balancer le buste.', 'Coudes qui avancent.', 'Sac trop léger : ajoute du poids quand tu finis tes séries sans effort.'],
    safety: 'Vérifie les coutures et les bretelles avant de charger.',
  },
  bag_curl_slow: {
    setup: 'Même position que le curl au sac à dos.',
    steps: [
      'Monte le sac vers la poitrine, coudes collés au corps.',
      'Redescends en comptant 4 secondes.',
      'Tends les bras en bas avant de remonter.',
    ],
    breathing: 'Souffle en montant, inspire pendant la descente.',
    mistakes: ['Descente qui accélère en fin de série.', 'Balancer le buste.'],
    safety: 'Vérifie les coutures et les bretelles avant de charger.',
  },
  band_curl_two_arms: {
    setup: 'Debout, les deux pieds sur l’élastique, une extrémité dans chaque main, bras tendus, paumes vers l’avant.',
    steps: [
      'Plie les coudes pour monter les mains vers les épaules.',
      'Les coudes restent collés au corps.',
      'Redescends lentement, en retenant l’élastique.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Balancer le buste.', 'Laisser l’élastique ramener les mains d’un coup.'],
    safety: 'Vérifie que l’élastique n’est pas fendillé et qu’il est bien calé sous les pieds.',
  },
  band_curl_one_arm: {
    setup: 'Debout, un pied sur l’élastique, les deux extrémités dans la même main, bras tendu, paume vers l’avant.',
    steps: [
      'Plie le coude pour monter la main vers l’épaule.',
      'Le coude reste collé au corps.',
      'Redescends lentement.',
      'Fais toutes les répétitions d’un bras, puis change.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Pencher le buste pour aider.', 'Coude qui avance.'],
    safety: 'Vérifie que l’élastique n’est pas fendillé et qu’il est bien calé sous le pied.',
  },
  bottle_lateral_raise: {
    setup: 'Debout, une bouteille d’eau pleine et fermée dans chaque main (1 à 1,5 litre), coudes légèrement fléchis.',
    steps: [
      'Monte les bras sur les côtés jusqu’à hauteur d’épaules.',
      'Garde les épaules basses, loin des oreilles.',
      'Redescends lentement.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Monter plus haut que les épaules.', 'Prendre de l’élan avec le buste.', 'Hausser les épaules.'],
  },
  bottle_lateral_raise_pause: {
    setup: 'Même position que les élévations latérales, une bouteille pleine dans chaque main.',
    steps: [
      'Monte les bras sur les côtés jusqu’à hauteur d’épaules.',
      'Tiens 2 secondes en haut.',
      'Redescends en 3 secondes.',
    ],
    breathing: 'Souffle en montant, respire normalement pendant la pause.',
    mistakes: ['Raccourcir la pause au fil de la série.', 'Hausser les épaules.'],
  },
  rear_delt_fly: {
    setup: 'Debout, genoux fléchis, buste penché, dos plat. Un haltère léger dans chaque main, bras vers le sol, coudes légèrement fléchis.',
    steps: [
      'Ouvre les bras sur les côtés jusqu’à hauteur d’épaules.',
      'Serre les omoplates en haut.',
      'Redescends lentement.',
    ],
    breathing: 'Souffle en ouvrant, inspire en redescendant.',
    mistakes: ['Haltères trop lourds : le mouvement devient un rowing.', 'Dos rond.', 'Se redresser pour prendre de l’élan.'],
    safety: 'Commence nettement plus léger que pour le rowing.',
  },
  hammer_curl: {
    setup: 'Debout, un haltère dans chaque main, bras tendus, paumes face à face, coudes contre le corps.',
    steps: [
      'Plie les coudes pour monter les haltères, paumes toujours face à face.',
      'Les coudes restent immobiles.',
      'Redescends lentement jusqu’aux bras tendus.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Balancer le buste.', 'Tourner les poignets.'],
  },
  dumbbell_hip_thrust: {
    setup: 'Haut du dos contre un canapé calé, pieds à plat largeur de bassin. Un haltère posé sur le pli des hanches, sur une serviette, tenu à deux mains.',
    steps: [
      'Pousse dans les talons et monte le bassin jusqu’à l’alignement épaules, hanches, genoux.',
      'Serre les fessiers 1 seconde en haut.',
      'Redescends en contrôle.',
    ],
    breathing: 'Souffle en montant, inspire en redescendant.',
    mistakes: ['Creuser le bas du dos en haut.', 'Pieds trop loin ou trop près : tibias verticaux en haut.'],
    safety: 'Le canapé ne doit pas reculer. Tiens l’haltère pendant tout le mouvement.',
  },
  dumbbell_split_squat: {
    setup: 'Une chaise calée contre un mur derrière toi, le dessus du pied arrière posé dessus. Un haltère dans chaque main, bras le long du corps.',
    steps: [
      'Descends en pliant le genou avant, buste légèrement penché.',
      'Arrête quand la cuisse avant est proche de l’horizontale.',
      'Pousse dans le talon avant pour remonter.',
      'Fais toutes les répétitions d’une jambe, puis change.',
    ],
    breathing: 'Inspire en descendant, souffle en montant.',
    mistakes: ['Genou avant qui rentre vers l’intérieur.', 'Pousser sur le pied arrière.'],
    safety: 'Maîtrise d’abord le squat bulgare sans charge. En cas de déséquilibre, lâche les haltères sur les côtés.',
  },
  dumbbell_calf_raise: {
    setup: 'Debout, un haltère dans chaque main, pieds largeur de bassin, près d’un mur.',
    steps: [
      'Monte haut sur la pointe des pieds.',
      'Tiens 1 seconde.',
      'Redescends lentement, talons au sol.',
    ],
    breathing: 'Souffle en montant, inspire en descendant.',
    mistakes: ['Rebondir en bas.', 'Rouler vers l’extérieur du pied.'],
  },
  dumbbell_pullover: {
    setup: 'Allongé sur le dos au sol, genoux pliés. Un haltère tenu à deux mains au-dessus de la poitrine, bras presque tendus.',
    steps: [
      'Descends l’haltère derrière la tête, coudes à peine fléchis.',
      'Arrête juste avant le sol, sans creuser le dos.',
      'Ramène l’haltère au-dessus de la poitrine.',
    ],
    breathing: 'Inspire en descendant, souffle en remontant.',
    mistakes: ['Creuser le bas du dos.', 'Plier les coudes : le mouvement passe dans les triceps.'],
    safety: 'L’haltère passe au-dessus du visage : vérifie que les poids sont bien serrés, tiens-le fermement et commence léger.',
  },

  // Warm-up drills needing equipment (they replace march_jacks)
  rower_warmup: {
    setup: 'Assis sur le rameur, pieds sanglés, résistance basse.',
    steps: [
      'Pousse d’abord avec les jambes, puis bascule légèrement le buste en arrière, puis tire la poignée vers le bas des côtes.',
      'Reviens dans l’ordre inverse : bras, buste, puis jambes.',
      'Rythme facile, que tu montes doucement sur 3 minutes.',
    ],
    breathing: 'Souffle en tirant, inspire en revenant.',
    mistakes: ['Tirer avec les bras avant de pousser avec les jambes.', 'Dos arrondi.'],
  },
  rope_warmup: {
    setup: 'Corde réglée : un pied dessus, les poignées arrivent aux aisselles.',
    steps: [
      'Petits sauts souples sur l’avant du pied, poignets qui tournent la corde.',
      'Fais des pauses libres : c’est un échauffement, pas un effort.',
      'Continue 2 minutes au total.',
    ],
    breathing: 'Respire régulièrement.',
    mistakes: ['Partir trop vite.', 'Sauter trop haut.'],
  },
};
