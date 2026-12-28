# AUDIT SPORTIF — SPORT-01

> **Date** : 2026-12-28 (S20) · **Cadre** : D-63. Audit du contenu sportif (moteur et catalogue), distinct des audits de projet A01, A02 et du futur A03 : il ne remet pas leur compteur à zéro.
> **Auteur** : Claude. C'est une lecture de sources et une mesure du moteur, **pas l'avis d'un coach**. Aucune ligne du moteur ni du catalogue n'a été changée.

## En bref

L'image : le menu est varié et les portions sont bonnes, mais l'assiette du débutant arrive sans l'un des quatre plats principaux, le tirage.

1. **À corriger** : un débutant sans haltères ne tire pas, même avec une barre, des élastiques ou une kettlebell. Son exercice de « tirage » est le Superman, qui fait travailler le bas du dos, ou la suspension à la barre (constat 1).
2. **À corriger** : l'échelle « Charnière de hanche » mélange deux muscles. Sans matériel, les ischio-jambiers attendent le quatrième niveau (constat 2).
3. **À décider** : un pratiquant avancé recommence en bas des échelles que le bilan ne teste pas (constat 3).
4. **Ce qui tient** : volume, séries, réserve de deux répétitions, logique des échelles, alternance.

## Méthode

- **Mesure** : le vrai moteur, sur 9 600 programmes (5 objectifs, 4 durées, 2 à 6 séances, 8 jeux de matériel, 3 niveaux, avec ou sans priorité). « Intermédiaire » = toutes les échelles au milieu ; « avancé » = toutes en haut.
- **Comptage** : une série compte 1 pour un muscle principal, ½ pour un muscle secondaire. Pelland 2026 a comparé trois comptages ; les données soutiennent le mieux celui-ci.
- **Carte des muscles** : écrite par Claude, exercice par exercice, **non sourcée dans son ensemble**. Elle a été refaite avec une seconde carte, où triceps, fessiers, dorsaux et biceps deviennent secondaires dans les mouvements qui les partagent. Un constat qui change d'une carte à l'autre est dit fragile.
- **Limite commune** : une série facile compte autant qu'une série dure.

### Repères

| Repère | Source | Lu |
|---|---|---|
| Au moins 2 séances par semaine, tous les grands groupes musculaires | ACSM 2026, PMC12965823 | texte intégral |
| Quatre zones suffisent : haut et bas du corps, en poussée et en tirage (avis des auteurs) | ACSM 2026 · « is sufficient to target major muscle groups » | texte intégral |
| Prise de muscle : mieux à partir de 10 séries par muscle et par semaine ; gains décroissants vers 18 à 20 | ACSM 2026 | texte intégral |
| Force : charges ≥ 80 % du maximum, 2 à 3 séries par exercice | ACSM 2026 | texte intégral |
| Viser 2 à 3 répétitions en réserve ; l'échec n'est pas nécessaire | ACSM 2026 | texte intégral |
| La prise de muscle augmente quand on finit plus près de l'échec ; la force, presque pas | Robinson 2024, PMID 38970765 | résumé |
| À volume égal, la fréquence change peu la prise de muscle | Schoenfeld 2019, PMID 30558493 | résumé |
| Trois jours de suite ou espacés : mêmes gains sur 7 semaines, 21 hommes | da Silva Carvalho 2018, PMID 27682004 | résumé |

## Constats

### 1. Débutant sans haltères : aucun tirage — à corriger
Séries par semaine de vrai tirage du haut du corps, prise de muscle, 45 min, 3 séances :

| Niveau | Rien | Élastiques | Barre | Haltères | Kettlebell |
|---|---|---|---|---|---|
| Débutant | **0** | **0** | **0** | 6 | **0** |
| Intermédiaire | 12 | 10,5 | 18 | 15 | 10,5 |

- **Cause** : le premier niveau de « Tirage horizontal » est le Superman (catalog.ts · « Allongé sur le ventre, lever bras et jambes »). Il muscle le bas du dos et les fessiers : rien n'y est tiré. L'app l'annonce pourtant comme tirage, en premier exercice, jumelé aux pompes.
- **Avec des élastiques**, le tirage élastique n'arrive qu'au niveau suivant. **Avec des anneaux**, le rowing aux anneaux n'est qu'un accessoire tardif, alors que son premier niveau convient à un débutant. **Avec une barre**, le début est la suspension : utile pour la prise, mais le compte reste à zéro.
- **Haltères** : le tirage vient du rowing, un accessoire qui disparaît à 30 min (0 série). **Anneaux seuls** : non mesuré.
- **Durée** : en suivant l'objectif affiché (+1 répétition par séance), il faut environ 5 séances pour quitter le Superman en prise de muscle, 11 en endurance. C'est donc temporaire, sauf pour qui n'a pas de table solide.
- **Preuve** : solide. Une des quatre zones de l'ACSM manque, avec les deux cartes. Le rowing inversé, lui, sollicite fortement dorsaux, biceps et trapèzes (Youdas 2016, PMID 26422610).

### 2. La « charnière de hanche » change de muscle en route — à corriger
- Niveaux 1 à 3 (ponts, hip thrust) : surtout les fessiers. Niveaux 4 à 6 (leg curl glissé, nordic) : surtout les ischio-jambiers.
- Sans matériel, un intermédiaire a donc **0 série directe** pour les ischios ; en haut de l'échelle, il en gagne et ses fessiers passent de 16,5 à 9 séries.
- **Preuve** : bonne. Tsaklis 2015 (PMC4492645, 20 athlètes) classe le pont sur une jambe en intensité faible pour les ischios, le pont talons sur une chaise en moyenne, le leg curl glissé et le nordic en haute.
- **Conséquence** : le saut du niveau 3 au niveau 4 est aussi le plus brutal de l'échelle, puisque le muscle visé n'a pas été préparé.

### 3. Un pratiquant avancé recommence en bas des échelles non testées — à décider
- Le bilan teste une échelle par famille (generate.ts · « One ladder per family »). La charnière, la poussée verticale, le tirage horizontal (si on a une barre), le gainage latéral et le gainage dynamique partent du premier niveau.
- Quelqu'un qui fait des squats bulgares commence donc par un pont fessier sur deux jambes, en exercice principal.
- **Atténuation** : la consigne est de s'arrêter à 2 répétitions en réserve. Celui qui la suit au-delà de l'objectif monte d'un niveau par séance.
- **Preuve** : certaine pour le moteur ; la gêne réelle n'a pas été observée.

### 4. Muscles souvent peu servis — à surveiller
Part des 9 600 programmes sous 4 séries par semaine : mollets 76 %, côté de hanche 61 %, bas du dos 58 %, épaule latérale 54 %, biceps 31 %. Le seuil de 4 (2 séries, 2 fois par semaine) est déduit des minimums de l'ACSM, pas cité.
- **Pas un défaut en soi** : l'ACSM juge les quatre zones suffisantes. Cela compte surtout pour l'objectif « Prise de muscle ».
- Les mollets et le côté de hanche n'entrent que s'il reste du temps (D-58) : en pratique à partir de 60 à 75 min.

### 5. Beaucoup de séries aux rythmes élevés — à surveiller, chiffre fragile
- À 5 ou 6 séances de 60 à 75 min avec barre et haltères : jusqu'à 58 séries pour les fessiers et 47 pour les triceps. Le repère des gains décroissants est de 18 à 20.
- **Fragile** : la part des programmes au-dessus de 20 séries passe de 41 à 14 % pour les triceps et de 45 à 29 % pour les fessiers avec la seconde carte.
- Les sources parlent de gains décroissants, pas de danger. Le vrai coût est du temps qui rapporte peu, et une récupération incertaine.

### 6. Ordre des échelles : bon dans l'ensemble
| Échelle | Verdict | Preuve |
|---|---|---|
| Pompes | Ordre confirmé : mains sur 60 cm 41 % du poids du corps, genoux 49 %, sol 64 %, pieds surélevés 70 à 74 %. **Sur un banc bas (30 cm, 55 %), les pompes inclinées sont plus dures que sur les genoux.** Le passage genoux → sol est une grosse marche | Wurm et al. (actes ISBS) ; ordre lu dans le résumé, chiffres vus par un moteur de recherche |
| Tractions | Supination avant pronation : cohérent, les biceps aident plus. La prise large comme niveau supérieur n'est pas démontrée | Youdas 2010, PMID 21068680 |
| Tirage horizontal | Premier niveau hors sujet | constat 1 |
| Charnière de hanche | Deux échelles en une | constat 2 |
| Squats, gainage, latérales, mollets, kettlebell, anneaux | Rien de choquant ; **aucune source trouvée sur l'ordre** | jugement |
| Équilibre | Niveaux 2 et 3 très proches : tous deux ventre au mur, seule la hauteur change | jugement |

Le principe même des échelles a un appui : quatre semaines de pompes progressives ont augmenté la force au développé couché (Kotarsky 2018, PMID 29466268, 23 hommes).

### 7. Alternance d'un jour à l'autre : pas de correction
- 5 ou 6 séances : aucun grand muscle n'est chargé deux séances de suite. Seuls les abdominaux (53 % des programmes) et les obliques (34 %) reviennent, par choix (D-47).
- 2 à 4 séances : A et B travaillent tout le corps et se recouvrent. L'app ne conseille nulle part d'espacer les séances. À 4 par semaine, deux jours de suite sont inévitables. L'essai disponible ne montre pas de perte ; il est petit et court.

### 8. Un nom faux
« Soulevé de terre jambes tendues » : la fiche demande des genoux légèrement fléchis. Le mouvement décrit est le **soulevé de terre roumain**.

## Ce qui tient, vérifié
- Deux séries au minimum, 2 à 3 pour la force, réserve de 2 répétitions : conformes à l'ACSM 2026.
- Prise de muscle, 45 min, 3 séances, intermédiaire sans matériel : les zones du haut dépassent 10 séries ; le bas en a 7,5 en poussée et 9 en tirage, juste en dessous.
- Les longues fourchettes (endurance, affinage) ne pénalisent pas la prise de muscle : l'ACSM trouve des résultats semblables de 30 à 100 % du maximum.
- Objectif « Force » au poids du corps : les charges ≥ 80 % du maximum ne sont atteintes que si le niveau est vraiment dur. L'échelle y mène, l'app ne peut pas le vérifier.

## Propositions — rien n'est fait sans accord
Une échelle en ligne ne s'allonge qu'en fin (D-19). Toutes les corrections passent donc par une **nouvelle échelle** ou par l'ordre des choix dans les recettes. Une nouvelle échelle demande un nouveau numéro de schéma (précédents : D-49, D-58).

| N° | Proposition | Règle | Avis de Claude |
|---|---|---|---|
| P1 | Nouvelle échelle de tirage débutant sans table : tirage debout à une serviette ou un drap coincé dans une porte fermée, de plus en plus incliné. Le Superman sort du rôle de tirage principal | constat 1 | **à faire en premier** ; sécurité de l'ancrage à rédiger avec soin |
| P2 | Avec élastiques ou anneaux, commencer directement par leur tirage | constat 1 | à faire, petit |
| P3 | Nouvelle échelle « Ischio-jambiers sans matériel » : pont talons éloignés, pont talons sur une chaise, puis leg curl glissé en descente seule | constat 2 | à faire |
| P4 | Demander aussi le niveau en charnière au bilan, sans test au maximum | constat 3 | à faire, à cadrer (longueur du bilan) |
| P5 | Renommer le soulevé de terre | constat 8 | à faire, texte seul |
| P6 | Préciser « à hauteur de hanche ou plus » pour les pompes inclinées | constat 6 | à faire, texte seul |
| P7 | Plafonner les séries par muscle aux rythmes élevés | constat 5 | attendre : chiffre fragile |
| P8 | Garantir mollets et épaules latérales en « Prise de muscle » | constat 4 | attendre |
| P9 | Conseiller d'espacer les séances de 2 à 4 par semaine quand c'est possible | constat 7 | facultatif, texte seul |

**Pour la bibliothèque**, par ordre d'utilité : tirage débutant (P1), ischios (P3), bas du dos (le Superman y a sa vraie place), biceps sans matériel, épaule latérale sans matériel.

## Angles morts / ce qui ferait changer d'avis
- **Un coach** pourrait contester la carte des muscles et l'ordre des échelles non sourcées.
- **Les études d'activité musculaire (EMG)** mesurent un signal électrique, pas un gain de muscle.
- **Les populations étudiées** sont surtout de jeunes adultes, souvent des hommes. Rien ici ne valide le programme des plus de 65 ans ; pour les moins de 18 ans, seul le nombre de séries a été confronté à une source (D-60).
- **P1** tomberait si aucune variante à la porte n'est jugée assez sûre.
- **La mesure** porte sur les séances proposées, pas sur celles que l'on modifie ni sur celles réellement faites. Le script n'est pas versionné.
