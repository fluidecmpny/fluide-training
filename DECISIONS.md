# DECISIONS — fluide.training

> Registre append-only des décisions structurantes. Format et règles : skill `registres-projet`.

## D-01 — Distribution : PWA statique sur GitHub Pages
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12)
- **Contexte** : il faut une app accessible gratuitement, installable sur téléphone et utilisable sans réseau en salle.
- **Options** : PWA statique sur GitHub Pages · app native (stores) · web app avec serveur
- **Retenue** : PWA sur GitHub Pages. Gratuit, sans serveur, installable, hors ligne.
- **Écartée nommée** : app native, à cause du compte Apple à 99 $/an, d'un Mac obligatoire et de la validation des stores. Serveur : inutile sans comptes (D-02).

## D-02 — Données locales uniquement, sans compte
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12)
- **Contexte** : chaque utilisateur s'entraîne seul sur son téléphone, et le suivi doit tenir sur plusieurs années.
- **Options** : localStorage · IndexedDB (lib `idb`) · backend avec comptes et synchronisation
- **Retenue** : `localStorage` derrière un module unique avec schéma versionné, plus un export/import JSON. Volume estimé à environ 1 Mo sur 3 ans, sous la limite de 5 Mo. Pas de dépendance, et API simple.
- **Écartée nommée** : IndexedDB, plus lourde pour un gain nul à ce volume (on peut y migrer derrière le module de stockage). Backend : hors périmètre, avec RGPD et coûts en plus.

## D-03 — Stack : Vite + TypeScript + Svelte 5 + Vitest
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12)
- **Contexte** : plusieurs écrans, de l'état et un moteur à tester. Le code doit rester lisible par fluideadmin, qui apprend.
- **Options** : Svelte 5 · React · vanilla JS sans build
- **Retenue** : Svelte 5, dont la syntaxe est proche du HTML, le bundle léger et la réactivité simple. Dépendances : `svelte`, `vite`, `@sveltejs/vite-plugin-svelte`, `typescript`, `svelte-check`, `vitest`, `vite-plugin-pwa`.
- **Écartée nommée** : React, plus répandu mais plus verbeux à lire. Vanilla : devient spaghetti avec plusieurs écrans et de l'état.

## D-04 — Moteur de programme déterministe à règles, catalogue en données
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12)
- **Contexte** : le programme doit s'adapter au niveau et progresser. Une erreur de calcul invisible fait stagner l'utilisateur ou le blesse.
- **Options** : règles déterministes + catalogue JSON · génération par IA
- **Retenue** : règles (placement sur les échelles de progression, double progression, re-test périodique), dans un moteur pur couvert par des tests obligatoires.
- **Écartée nommée** : IA, imprévisible, intestable, payante et dépendante du réseau.

## D-05 — Objectifs proposés au bilan
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12)
- **Contexte** : l'objectif oriente les fourchettes de répétitions, les temps de repos et le choix des exercices.
- **Options** : force · prise de muscle · endurance · callisthénie (figures) · affinage silhouette
- **Retenue** : les cinq. « Affinage silhouette » donne des circuits à forte densité, avec un message explicite sur le poids de l'alimentation et sans promesse de perte de poids.
- **Écartée nommée** : « perte de poids » comme libellé, car c'est une promesse que l'entraînement seul ne tient pas.

## D-06 — Matériel déclaré au bilan
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12)
- **Contexte** : le programme ne doit proposer que des exercices faisables avec le matériel dont l'utilisateur dispose.
- **Options** : liste fixe imposée · liste à cocher au bilan
- **Retenue** : liste à cocher au bilan, modifiable ensuite : poids du corps (toujours), barre de traction, haltères (avec la charge max disponible), élastiques. Le moteur filtre le catalogue selon ce matériel.
- **Écartée nommée** : barres parallèles, retirées à la demande de fluideadmin.

## D-07 — Dépôt public sous licence MIT, interface en français
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12)
- **Contexte** : publication sur GitHub pour faciliter l'accès.
- **Options** : MIT · licence plus restrictive ; FR seul · i18n
- **Retenue** : MIT, et une interface en français seulement.
- **Écartée nommée** : i18n, coût d'infrastructure sans public identifié.

## D-08 — Stratégie iPhone
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12)
- **Contexte** : une grosse partie des utilisateurs est sur iPhone. Safari purge le stockage des sites non installés après 7 jours d'inactivité et gère moins bien certaines API.
- **Options** : installation sur l'écran d'accueil guidée · usage dans Safari sans installation
- **Retenue** : un guide d'installation sur l'écran d'accueil au premier lancement, `navigator.storage.persist()`, un rappel d'export régulier, et un repli si le wake lock n'est pas disponible.
- **Écartée nommée** : usage dans Safari sans installation, qui expose à la purge du stockage.

## D-09 — Garder vite-plugin-pwa 2.x malgré 4 vulnérabilités modérées
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12) — « garde vite-plugin-pwa 2.x »
- **Contexte** : `npm audit` signale 4 vulnérabilités modérées (minimatch, via workbox-build) dans l'outillage de build. Le seul correctif rétrograde le plugin en 1.1.0 (cassant).
- **Options** : garder la 2.x · rétrograder en 1.1.0 · retirer le plugin
- **Retenue** : garder la 2.x. Elle ne sert qu'au build, sur des motifs de fichiers que nous écrivons, et n'est pas embarquée dans l'app. `npm audit` à revérifier en S03.
- **Écartée nommée** : rétrogradation en 1.1.0, cassante pour un risque qui ne touche pas l'app livrée.

## D-10 — L'interface tutoie l'utilisateur
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12) — « Tutoiement »
- **Contexte** : choix fait par Claude en S02 sans accord, pour un ton de coach, soumis à fluideadmin à l'ouverture de S03.
- **Options** : tutoiement · vouvoiement
- **Retenue** : tutoiement, sur tous les textes de l'interface.
- **Écartée nommée** : vouvoiement, plus distant que le ton coach visé.

## D-11 — Mise à jour de l'app : silencieuse, au lancement suivant
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12) — « D-11 validée »
- **Contexte** : quand une nouvelle version est déployée, le service worker doit décider quand elle remplace l'ancienne. Sur iPhone, une app installée n'est presque jamais « fermée » : sans activation immédiate, une mise à jour peut attendre des semaines.
- **Options** : (a) activation immédiate, sans rechargement forcé, nouvelle version au lancement suivant · (b) bandeau « nouvelle version, recharger ? » · (c) activation et rechargement automatiques
- **Retenue** : (a). Aucune interruption de séance, aucun écran de plus, zéro code d'interface. Vérifié en navigateur : le nouveau build est servi au rechargement qui suit l'activation.
- **Écartée nommée** : (c), un rechargement forcé pendant une séance coupe le minuteur à l'écran (la séance survit, mais l'expérience est mauvaise) ; (b), un écran de plus pour un gain faible tant que l'app n'a pas de changement qui exige une action de l'utilisateur.

## D-12 — Nom de l'app : fluide.training
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12) — « nom : fluide.training »
- **Contexte** : « Prototype c'est pas bon » (fluideadmin, 05/12). Le nom apparaît dans le titre, le manifest, l'icône d'écran d'accueil et les textes.
- **Options** : Palier · Échelon · Cran · Barreau (pistes de Claude) · fluide.training (fluideadmin)
- **Retenue** : fluide.training pour tout ce qui se voit. **La clé de stockage interne `fluide:data` ne change pas** : la renommer rendrait l'historique existant invisible sans migration.
- **Écartée nommée** : renommer aussi la clé de stockage, risque de perte de données apparente pour zéro bénéfice visible.

## D-13 — Navigation par barre d'onglets : Accueil · Exercices · Réglages
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12) — « Découpage : ok », sur un découpage S04 qui nommait la barre d'onglets
- **Contexte** : l'app passait d'un écran à l'autre selon l'état, sans navigation. Le tableau de bord, la liste d'exercices et les futurs réglages (export) demandent de pouvoir circuler.
- **Options** : barre d'onglets en bas · accueil unique avec des liens
- **Retenue** : barre d'onglets en bas (Accueil · Exercices · Réglages), masquée pendant le bilan et le mode séance.
- **Écartée nommée** : accueil unique avec des liens, qui grossit à chaque écran ajouté.

## D-14 — Thème : bouton Sombre · Clair · Auto, Sombre par défaut ; schéma v2
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12) — « B, schéma v2 ok, en S05 »
- **Contexte** : fluideadmin demande un bouton pour passer du thème sombre au thème clair. Mémoriser le choix ajoute un champ aux réglages stockés : changement de schéma.
- **Options** : (A) suivre le réglage du téléphone, sans bouton ni changement de schéma · (B) bouton à 3 positions Sombre · Clair · Auto · (C) bouton à 2 positions Sombre · Clair
- **Retenue** : (B), dans l'onglet Réglages. Le défaut reste Sombre, comme le veut le MANDAT (« un thème sombre par défaut »). Le schéma de stockage passe en v2 (`settings.theme`) : migration v1 → v2 qui ajoute `theme: 'dark'`, avec un test. Livré en S05, avec l'export/import, pour tester l'aller-retour en v2 une seule fois. Si une autre case doit entrer dans le schéma d'ici là, on la regroupe dans la même migration.
- **Écartée nommée** : (A), qui ne répond pas à la demande d'un bouton ; (C), qui se prive du suivi automatique pour un gain de coût négligeable.

## D-15 — Couleur d'accent : orange
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12) — « accent orange »
- **Contexte** : les nouvelles icônes sont en dégradé orange (#FF7A18 → #FF2D55). Le vert menthe actuel (#7dd3a8) devient illisible sur fond clair.
- **Options** : orange dans les deux thèmes · orange en clair seulement, vert en sombre
- **Retenue** : accent orange dans l'interface. Les teintes exactes se règlent par thème, contraste vérifié (texte principal et mode séance lisibles à 1 m). Livré en S05 avec le thème clair : une seule refonte des couleurs. Lecture « dans les deux thèmes » faite par Claude sur la formule « accent orange » : à confirmer d'un mot à l'ouverture de S05.
- **Écartée nommée** : barre d'état et écran de démarrage en orange (`theme_color` / `background_color` du fichier `manifest-icons.json`), en rupture avec une interface sombre.

## D-16 — Libellé sous l'icône : FTrainer
- **Date** : 2026-12-05 · **Statut** : validée fluideadmin (05/12) — « FTrainer plutôt »
- **Contexte** : D-12 nomme l'app fluide.training, mais iOS coupe le libellé sous l'icône vers 12 caractères (« fluide.trai… »). Concerne `short_name` du manifest et `apple-mobile-web-app-title`.
- **Options** : fluide (Claude) · fluide.train · FTrainer (fluideadmin)
- **Retenue** : FTrainer sous l'icône ; fluide.training partout ailleurs (titre, textes, nom complet du manifest).
- **Écartée nommée** : fluide.training tronqué par iOS.

## D-17 — Dépôt public pseudonyme, garde-fou local
- **Date** : 2026-12-13 · **Statut** : validée fluideadmin (13/12) — « Plan validé », sur un plan d'audit de publication qui énumérait la réécriture d'historique, le garde-fou et l'épinglage des actions
- **Contexte** : avant le premier push d'un dépôt public (D-07), l'audit de publication a trouvé l'identité civile du porteur dans les 21 commits (auteur, committer), dans la LICENSE et, pour le prénom, dans la doc de travail. Tout ce qui est poussé une fois sur un dépôt public peut être aspiré sans retour possible.
- **Options** : publier tel quel · pseudonymiser l'historique avant le premier push · garder la doc de travail dans un dépôt privé séparé
- **Retenue** : pseudonymiser. Dans le dépôt, le porteur s'écrit **fluideadmin** ; l'identité git et le titulaire de la LICENSE sont **fluidecmpny** avec l'adresse noreply GitHub, réglés dans la config git **locale** du dépôt. L'historique a été réécrit le 13/12 avant tout push (l'ancien nom de code de l'app y devient « Prototype »). Deux hooks locaux non versionnés (`.git/hooks/pre-commit`, `commit-msg`) refusent tout commit qui porterait l'identité civile ou une adresse personnelle. Les actions du workflow sont épinglées par SHA de commit (une étiquette peut être déplacée par qui contrôle l'action, un SHA non).
- **Écartée nommée** : publier tel quel (fuite d'identité irréversible) ; dépôt privé séparé pour la doc (double gestion, gain marginal une fois la doc pseudonymisée).
- **Clé de stockage** : renommée en `fluide:data` / `fluide:corrupted` le 13/12 (fluideadmin : « ok pour renommer »), par une seconde réécriture d’historique faite avant tout push et toute installation, donc sans migration. Effet de bord assumé : dans l’historique réécrit, D-12 retient déjà `fluide:data`. À partir d’ici, la règle de D-12 s’applique à cette clé : elle ne change plus.

## D-18 — Anatomie de séance de coach, séances A/B, durée calculée
- **Date** : 2026-12-13 · **Statut** : validée fluideadmin (13/12) — « ok tout validé, tu peux dérouler », sur le cadrage S05 (blocs A à C)
- **Contexte** : une séance annoncée 45 min dure ~15 min (mesure fluideadmin). Le moteur fait une séance type, un exercice par famille, sans échauffement, et la durée ne sert qu'à plafonner un nombre d'exercices jamais atteint.
- **Options** : garder une séance type en ajoutant des séries · séances A/B à ossature fixe, remplies selon une durée calculée
- **Retenue** : ossature échauffement → figures → bloc principal (poly-articulaires, tirage et poussée en superset antagoniste) → accessoires et gainage → retour au calme. Deux séances A/B en alternance, toutes deux corps entier. Le moteur estime la durée (échauffement + séries × (effort + mise en place + repos) + retour au calme) et remplit la séance jusqu'à la durée annoncée, sous test. Ordre d'après l'ACSM 2009 (« large before small… multiple-joint before single-joint »). Échauffement et retour au calme : pratique de coach, non sourcés.
- **Écartée nommée** : ajouter des séries à la séance actuelle, qui allonge sans corriger les mouvements absents (charnière, poussée verticale, tirage horizontal avec barre).

## D-19 — Catalogue enrichi, ajouts en fin d'échelle seulement, réglages recalés sur l'ACSM
- **Date** : 2026-12-13 · **Statut** : validée fluideadmin (13/12) — « ok tout validé, tu peux dérouler », sur le cadrage S05 (blocs D et E)
- **Contexte** : le niveau d'un utilisateur est stocké comme un rang dans l'échelle ; insérer un barreau au milieu décalerait tout le monde. Les réglages chiffrés n'avaient jamais été confrontés à une source.
- **Options** : réordonner les échelles existantes (migration) · n'ajouter qu'en fin d'échelle ou dans de nouvelles échelles
- **Retenue** : nouvelles échelles (charnière, poussée verticale, gainage latéral, gainage dynamique, élastique épaules, L-sit, front lever) et nouveaux exercices haltères ; les échelles existantes ne reçoivent de barreaux qu'en fin. Force : 3 séries, 180 s de repos. Consigne « garde 2 répétitions en réserve » (ACSM 2026). Pas de charge haltère de 1 kg sous 20 kg, 2 kg au-delà (ACSM 2009 vise 2-10 % ; le matériel impose 1 kg minimum).
- **Écartée nommée** : réordonner les échelles existantes, qui demande une migration des niveaux stockés pour un gain d'ordre seulement.

## D-20 — Deux objectifs au plus : un principal, un secondaire ; schéma v2
- **Date** : 2026-12-13 · **Statut** : validée fluideadmin (13/12) — « ok tout validé, tu peux dérouler », sur le cadrage S05 (bloc F)
- **Contexte** : fluideadmin veut pouvoir choisir deux objectifs (« deux maximum ») et que l'app mélange les exercices. Le schéma stocke un seul objectif.
- **Options** : deux objectifs à parts égales · principal + secondaire · une séance par objectif en alternance
- **Retenue** : principal (réglages du bloc principal, ~2/3 du temps) + secondaire (son propre bloc, placé selon l'intensité : figures en tête, circuit en fin). Un exercice appartient à un seul bloc, pour que sa fourchette ne change pas d'une séance à l'autre. Schéma v2 : `goal` devient `goals`, migration + test. Précise D-14 sur le numéro : le thème passe en v3 (ou rejoint la même migration s'il est livré ensemble). Exécution en S06.
- **Écartée nommée** : alternance par séance, qui ne travaille chaque objectif qu'une fois par semaine à 2 séances ; parts égales, moins cohérent physiologiquement.

## D-21 — Thème livré seul en schéma v2, deux objectifs en v3
- **Date** : 2026-12-13 · **Statut** : validée fluideadmin (13/12) — « ok pour (a) »
- **Contexte** : D-14 met le thème en schéma v2 ; D-20 donne la v2 aux deux objectifs et la v3 au thème, « ou la même migration s'il est livré ensemble ». Le thème est livré avant les objectifs.
- **Options** : (a) le thème prend la v2 maintenant, les objectifs la v3 en S06 · (b) attendre S06 et livrer les deux dans une seule migration
- **Retenue** : (a). Deux petites migrations testées chacune valent mieux qu'une grosse, et le thème clair n'attend pas. Précise D-20 sur le numéro seulement : `goals` arrivera par la migration v2 → v3.
- **Écartée nommée** : (b), qui reporte le thème clair d'une session pour économiser une migration.

## D-22 — Export / import et rappel d'export avant la migration v3
- **Date** : 2026-12-13 · **Statut** : validée fluideadmin (13/12) — « Export d'abord (Recommandé) », réception d'A01 (P1)
- **Contexte** : A01 n°1. MANDAT (périmètre v1), D-08 et D-14 prévoient l'export ; il n'a pas été livré, l'app est publique, et la migration v2 → v3 (D-20, D-21) touchera des historiques réels dont personne n'a de copie. `exportJson` / `importJson` existent et sont testés dans storage.ts.
- **Options** : (a) export/import et rappel avant les deux objectifs · (b) deux objectifs d'abord, export ensuite · (c) export seul, rappel plus tard
- **Retenue** : (a). Écran Réglages (exporter, importer) et rappel d'export, en tête de S08, puis les deux objectifs.
- **Écartée nommée** : (b), migrer des historiques réels sans moyen de les sauvegarder avant.

## D-23 — Records, courbes, re-test et matériel modifiable restent en v1
- **Date** : 2026-12-13 · **Statut** : validée fluideadmin (13/12) — « Oui, tout (Recommandé) » et, pour records et courbes, « Gardés en v1 », réception d'A01 (P2)
- **Contexte** : A01 n°2. Records et courbes (MANDAT, objectif 5 et périmètre v1), re-test périodique (MANDAT, objectif 4 ; moteur prêt dans retest.ts) et matériel « modifiable ensuite » (D-06) sont absents de l'app, sans décision qui les reporte.
- **Options** : (a) les maintenir en v1, avec leur place nommée dans ETAT · (b) amender le MANDAT pour en sortir une partie · (c) panacher
- **Retenue** : (a) pour les quatre. ETAT les nomme dans sa file ; aucun ne reste « reporté sans date ».
- **Écartée nommée** : (b) pour records et courbes, et le statu quo — un cap qui dit une chose et une app qui en fait une autre.

## D-24 — Date du dernier export en schéma v3 ; deux objectifs en v4
- **Date** : 2026-12-13 · **Statut** : validée fluideadmin (13/12) — « ok go. on fait simple hein »
- **Contexte** : le rappel d'export de D-22 doit savoir quand la dernière sauvegarde a eu lieu, donc la stocker. D-21 réservait la v3 aux deux objectifs (D-20), qui viennent après l'export.
- **Options** : (a) v3 = `settings.lastExportAt` seul, les deux objectifs en v4 · (b) rappel toutes les 8 séances, sans changer le schéma
- **Retenue** : (a). Rappel sur l'Accueil si aucun export alors qu'au moins une séance existe, ou si le dernier date de plus de 14 jours (seuil proposé par Claude, non sourcé). Précise D-21 sur le numéro seulement. Le lot 1 se pousse et un export se fait **avant** que le lot 2 (migration v4) parte.
- **Écartée nommée** : (b), qui rappelle même juste après un export.

## D-25 — Objectif secondaire : Callisthénie ou Affinage seulement ; `secondaryGoal` en v4 ; copie avant migration
- **Date** : 2026-12-13 · **Statut** : validée fluideadmin (13/12) — « ok go, avec la copie auto avant migration »
- **Contexte** : D-20 veut un principal et un secondaire, avec un exercice dans un seul bloc. Or les séances A et B partagent des exercices entre bloc principal et accessoires : un secondaire qui changerait les fourchettes des accessoires ferait changer la fourchette d'un même exercice d'une séance à l'autre. fluideadmin : « on fait simple hein : l'app n'a pas vocation a bcp évoluer désormais ».
- **Options** : (a) secondaire limité à Callisthénie (figures en tête) et Affinage (accessoires en circuit final, repos courts, fourchettes du principal) · (b) tout objectif en secondaire, objectif mémorisé exercice par exercice
- **Retenue** : (a). Stockage v4 : `goal` reste et porte le principal, `secondaryGoal` facultatif s'ajoute (Assessment et Programme) au lieu du renommage en `goals` prévu par D-20. Avant toute migration, le document brut est copié sous une clé à part. Précise D-20 (forme du stockage, choix offerts) et D-24 (contenu de la v4).
- **Écartée nommée** : (b), un schéma plus lourd pour combiner des objectifs du même axe (Force, Prise de muscle, Endurance).

## D-26 — Le jeu entre dans le cap : campagne solo dont les boss sont les re-tests
- **Date** : 2026-12-20 · **Statut** : remplacée par D-68 (30/12)
- **Contexte** : retours d'un ami testeur : un avatar façon mini-RPG qui progresse avec le pratiquant. Le MANDAT (objectif 5) dit « pas la gamification gadget » ; le but du jeu restait ouvert.
- **Options** : (a) duels en ligne entre avatars · (b) mini-jeu de récolte pendant la séance · (c) campagne solo : caractéristiques indexées sur les familles de mouvement, boss = re-test, équipement gagné par la régularité
- **Retenue** : (c), locale. Le jeu ne récompense que la progression réelle (barreaux, régularité), jamais le volume brut. Le MANDAT est à réécrire en conséquence. fluideadmin se dit « prêt à challenger l'aspect hors ligne, site statique » plus tard : ce serait une D-nn neuve remplaçant D-01 / D-02, rien n'est tranché ici.
- **Écartée nommée** : (a) maintenant, qui exige serveur et comptes (D-01, D-02) ; (b), qui récompense le temps passé et dispute l'écran de séance.

## D-27 — Ordre de la refonte : descriptions, matériel, composition des séances, jeu
- **Date** : 2026-12-20 · **Statut** : validée fluideadmin (20/12) — « va pour […] l'ordre proposé »
- **Contexte** : quatre demandes du testeur (séances composables, exercices mieux décrits, matériel ajoutable à tout moment, avatar). Trois touchent au schéma de stockage.
- **Options** : jeu d'abord (le plus motivant) · du moins risqué au plus structurant, jeu en dernier
- **Retenue** : (1) descriptions d'exercices, sans changement de schéma · (2) matériel modifiable et catalogue étendu (D-06, D-23), avec la question des exercices au temps ou à la distance · (3) composition des séances, mode guidé ou libre ; l'écran de séance (lot 3 de S08) s'y rattache · (4) jeu, règles écrites avant le code. Le jeu se nourrit des trois autres.
- **Écartée nommée** : jeu d'abord : il dépendrait d'un catalogue et de séances encore en mouvement.

## D-28 — Fiches « Comment faire » en données du catalogue, par identifiant, jamais stockées
- **Date** : 2026-12-20 · **Statut** : validée fluideadmin (20/12) — plan S09 approuvé, D-28 nommée ; format « Texte structuré », relecture par fluideadmin seul
- **Contexte** : lot 1 de D-27. Un exercice n'est décrit que par une ligne (`cue`). Les prescriptions sont calculées à l'affichage et jamais stockées : une fiche lue dans le catalogue ne touche pas au schéma.
- **Options** : champs ajoutés à `Step` / `LoadedExercise` dans catalog.ts · fichier de données à part, indexé par identifiant
- **Retenue** : `src/lib/catalog/howto.ts` (placement, étapes, respiration, erreurs fréquentes, sécurité), texte seul, un test de complétude lie fiches et catalogue. Fiches relues par fluideadmin seul, pas par un coach.
- **Écartée nommée** : champs dans catalog.ts, qui triplerait le fichier des échelles ; schémas SVG et liens vidéo (coût, hors ligne).

## D-29 — Lot 2 : six accessoires facultatifs, matériel modifiable dans Réglages, sans version de schéma
- **Date** : 2026-12-20 · **Statut** : validée fluideadmin (20/12) — plan S10 « ok parfait, validé » ; schéma « 3. ok » ; « ok go pour l'option (b) »
- **Contexte** : lot 2 de D-27. Le testeur veut ajouter du matériel à tout moment ; corde et rameur se mesurent souvent en mètres, unité que le moteur ignore.
- **Options** : unités — échauffement seul · intervalles en secondes · nouvelle unité (mètres, calories) ; schéma — v5 de principe · élargissement des listes sans version ; roue et swiss ball en gainage — case en fin de recette (a) · tête de la case gainage dynamique (b)
- **Retenue** : kettlebell, swiss ball, roue, anneaux ou sangles, corde, rameur ; sept échelles en fin de catalogue (kettlebell sans poids stocké, progression par le mouvement) ; corde en secondes et à l'échauffement, rameur à l'échauffement ; option (b) pour le gainage, cases en fin de recette pour le reste ; `changeEquipment` : état gardé, barreau devenu impossible → barreau faisable en dessous au bas de fourchette, charge ramenée à l'haltère max ; pas de version de schéma : listes élargies, données stockées valides telles quelles.
- **Écartée nommée** : nouvelle unité (aucun repère de progression, déborde sur le lot 3) ; médecine-ball, parallettes (D-06), step, barre et disques ; option (a), qui donnait trois exercices de gainage par séance contre la règle de S05.

## D-30 — Records, courbes et re-test (D-23) entre le lot 3 et le jeu
- **Date** : 2026-12-20 · **Statut** : validée fluideadmin (20/12) — « 4. ok ça me va »
- **Contexte** : D-23 les maintient en v1 mais D-27 ne leur donnait pas de place dans l'ordre de la refonte.
- **Options** : avant le lot 3 · entre le lot 3 et le jeu · après le jeu
- **Retenue** : entre le lot 3 et le jeu : le jeu s'en nourrit (les re-tests y sont les boss, D-26).
- **Écartée nommée** : après le jeu, qui bâtirait la campagne sur des boss absents de l'app.

## D-31 — Lot 3 : échauffement et repères dans l'écran de séance, choix de la séance et retouche du jour
- **Date** : 2026-12-20 · **Statut** : validée fluideadmin (20/12) — « ok pour A, swing validé, ensuite B1 + B2 »
- **Contexte** : lot 3 de D-27. `warmupFor` / `cooldownFor` existent sans écran ; les séances A/B sont imposées ; la séance A porte deux charnières quand on a une kettlebell (S10).
- **Options** : B1 choisir sa séance · B2 retouche du jour (remplacer par une alternative de la même case, retirer) · B3 retouches gardées d'une séance à l'autre · B4 mode libre sur tout le catalogue
- **Retenue** : (A) écrans d'échauffement et de retour au calme sans minuteur, nom du bloc, « En alternance avec » ; B1 + B2 ; en séance A, la charnière kettlebell passe devant le pont fessier dans la case charnière. B3 reste ouverte (« pourquoi pas », 20/12) : à reprendre après usage de B2, par une D-nn propre.
- **Écartée nommée** : B4, qui retire au moteur l'équilibre du programme (MANDAT, garde-fous) et rend la durée estimée fragile.

## D-32 — Schéma v5 : la séance en cours porte la liste de ses exercices du jour
- **Date** : 2026-12-20 · **Statut** : validée fluideadmin (20/12) — « ok pour le schéma v5 et le plan, tu déroules »
- **Contexte** : la retouche du jour (D-31, B2) remplace des exercices ; la séance en cours ne stocke que la file des séries et relit la séance A/B du programme, donc un rechargement ou la clôture créditeraient le mauvais exercice.
- **Options** : (a) v5, champ facultatif `exercises` dans `ActiveSession`, migration sans transformation · (b) même champ sans version, sur le précédent de D-29 · (c) retrait seul, sans remplacement
- **Retenue** : (a). La règle du CLAUDE.md local est explicite pour un champ ajouté ; une migration d'identité coûte peu et passe par la copie avant migration (D-25).
- **Écartée nommée** : (b), précédent de contournement de la règle de schéma ; (c), qui perd « pas de barre aujourd'hui, le rowing à la place ».

## D-33 — Pas d'audit au changement de phase : la cadence 5 seule déclenche l'audit
- **Date** : 2026-12-21 · **Statut** : validée fluideadmin (21/12) — « Et non pour l'audit de changement de phase »
- **Contexte** : la skill `audit-de-projet` prévoit aussi un audit à chaque changement de phase ; la question était ouverte depuis S09.
- **Options** : audit à chaque changement de phase en plus de la cadence · cadence seule
- **Retenue** : cadence seule (5 sessions), choix de fluideadmin.
- **Écartée nommée** : l'audit au changement de phase, qui ajoutait une session d'audit hors compteur.

## D-34 — Accueil = aujourd'hui, Progrès = le chemin parcouru ; tout ajout dit ce qu'il retire
- **Date** : 2026-12-22 · **Statut** : validée fluideadmin (22/12) — « ok tout validé »
- **Contexte** : vigilance de fluideadmin, « on est tout doucement en train de surcharger un peu l'interface. il faut penser ergonomie et UX » (22/12). L'Accueil empile semaine, jusqu'à trois avis, prochaine séance avec choix et retouche, calendrier du mois.
- **Options** : (a) règle écrite et partage des rôles entre onglets · (b) revue d'ergonomie ponctuelle sans règle · (c) rien, au cas par cas
- **Retenue** : (a). L'Accueil porte ce qui sert aujourd'hui (semaine, avis, prochaine séance) ; l'onglet Exercices devient « Progrès » et reçoit le calendrier du mois. Tout lot qui ajoute un élément à un écran dit ce qu'il retire ou cache ; le plan le nomme.
- **Écartée nommée** : (b), qui corrige une fois sans empêcher la surcharge suivante.

## D-35 — Records et courbes en S12, sans schéma ; le re-test après l'audit A02
- **Date** : 2026-12-22 · **Statut** : validée fluideadmin (22/12) — « ok tout validé »
- **Contexte** : D-30 place records, courbes et re-test entre le lot 3 et le jeu. Le re-test n'a pas d'écran et ses résultats ne seraient stockés nulle part ; records et courbes se calculent sur l'historique (nom de la variante et valeurs de chaque série).
- **Options** : records, courbes et re-test en une session · records et courbes d'abord, re-test (schéma v6) après l'audit · re-test d'abord
- **Retenue** : records et courbes d'abord, dans l'onglet Progrès (D-34) : fiche de progrès par exercice (record, courbe, accès à « Comment faire ») et mention « Record ! » en fin de séance. Record d'échelle = meilleure série sur une même variante, la première séance sur une variante n'en est pas un ; record haltères = meilleure série à une charge, plus la charge maximale faite. Ni volume ni tonnage ni score mêlant les variantes. Le re-test (schéma v6, option « Re-test » à côté de A et B) vient après A02.
- **Écartée nommée** : tout en une session, trop gros, et le changement de schéma passerait avant le regard de l'audit.

## D-36 — Le paragraphe de phase d'ETAT dit l'état, pas l'histoire
- **Date** : 2026-12-24 · **Statut** : validée fluideadmin (24/12) — « 1. ok », sur A02 P2
- **Contexte** : A02 n°5. 591 mots, une phrase datée par session ; l'histoire vit déjà dans PASSATIONS/.
- **Options** : (a) dix lignes au plus, recalées à chaque clôture · (b) le laisser grandir
- **Retenue** : (a) : ce qui marche, ce qui n'a pas été vu sur téléphone, ce qui manque au périmètre v1.
- **Écartée nommée** : (b), qui refait de la carte l'union des passations.

## D-37 — Le script de pilotage headless entre dans le dépôt comme test de fumée
- **Date** : 2026-12-24 · **Statut** : validée fluideadmin (24/12) — « 1. ok », sur A02 P3
- **Contexte** : A02 n°4. Le script a été réécrit cinq fois dans le scratchpad pour vérifier l'interface dans Chrome.
- **Options** : (a) `scripts/`, sans dépendance (WebSocket de Node 24, protocole natif de Chrome) · (b) continuer à le réécrire · (c) abandonner la vérification headless
- **Retenue** : (a), `npm run smoke`, lancé à la main, hors du workflow de déploiement. S'il casse à chaque lot sans rien attraper, il se supprime.
- **Écartée nommée** : (c), le seul contrôle d'interface entre deux essais sur iPhone ; le lancer dans le déploiement, où un test capricieux bloquerait une mise en ligne.

## D-38 — « Circuit final » n'est plus proposé quand l'objectif principal est Force
- **Date** : 2026-12-24 · **Statut** : validée fluideadmin (24/12) — « 1. ok », sur A02 P4
- **Contexte** : le circuit garde les fourchettes de l'objectif principal (D-25). Sous Force : 4 à 8 répétitions, 30 s de repos, ni force ni affinage.
- **Options** : ne plus le proposer · le garder · lui donner les fourchettes d'Affinage
- **Retenue** : ne plus le proposer au bilan. Les programmes et sauvegardes qui l'ont déjà restent valides. Précise D-25.
- **Écartée nommée** : les fourchettes d'Affinage, qui feraient changer la fourchette d'un même exercice d'une séance à l'autre (D-25).

## D-39 — Élargir une liste de valeurs stockées est un changement de schéma
- **Date** : 2026-12-24 · **Statut** : validée fluideadmin (24/12) — « 1. ok », sur A02 P6
- **Contexte** : A02 n°6. D-29 a élargi le matériel stocké sans version, D-32 a refusé la même voie pour un champ. La v6 arrive.
- **Options** : toute nouvelle valeur stockée = version · seulement les champs nouveaux
- **Retenue** : toute nouvelle valeur stockée = version, au besoin avec une migration d'identité : une ancienne version de l'app refuse alors une sauvegarde qu'elle ne saurait pas lire. D-29 reste en l'état. Un export est demandé à fluideadmin avant le push de la v6.
- **Écartée nommée** : la lecture de D-29, qui laisse passer des valeurs inconnues à l'import.

## D-40 — L'onglet « Exercices » de D-13 s'appelle « Progrès »
- **Date** : 2026-12-24 · **Statut** : validée fluideadmin (24/12) — « 1. ok », sur A02 P6
- **Contexte** : A02 n°10. D-34 a renommé l'onglet sans citer D-13.
- **Options** : le noter · laisser l'écart
- **Retenue** : la barre est Accueil · Progrès · Réglages. Précise D-13, dont le reste tient.
- **Écartée nommée** : laisser l'écart, qui ferait relever le même point au prochain audit.

## D-41 — Composer sa séance à partir de la séance proposée
- **Date** : 2026-12-24 · **Statut** : validée fluideadmin (24/12) — « ok tu peux dérouler! », sur le plan S14
- **Contexte** : beaucoup de cases de recette n'ont qu'un choix, donc rien à proposer en échange ; fluideadmin refait souvent le même remplacement (échéance de B3, D-31).
- **Options** : (a) agrandir « Modifier » : remplacer, ajouter, retirer, pour le jour ou pour de bon, sur A et B · (b) écran de composition à partir d'une page blanche · (c) B3 seul, garder un remplacement de la même case
- **Retenue** : (a). Le moteur garde les séries, les repos, la progression et la durée ; il prévient (durée dépassée, famille absente de A et B) sans bloquer. Un bilan refait repart des séances proposées. Ferme B3 et revient en partie sur le refus de B4 (D-31). Ajout permanent à l'Accueil : la seule mention « modifiée » (D-34).
- **Écartée nommée** : (b), qui perd l'équilibre de départ ; (c), qui laisse les cases à choix unique sans remplaçant. Hors lot : séance C, ordre des exercices, choix des séries.

## D-42 — Schéma v6 : séances gardées et nombre d'exercices principaux
- **Date** : 2026-12-24 · **Statut** : validée fluideadmin (24/12) — « ok tu peux dérouler! », sur le plan S14
- **Contexte** : le moteur reconstruit A et B à chaque mise à jour, barreau monté ou changement de matériel, et déduit les principaux de leur position (les trois premiers hors figures).
- **Options** : (a) `Programme.customSessions` à part, plus `mainCount` facultatif sur la séance et la séance en cours · (b) écrire dans `templates` avec un drapeau · (c) un rôle par exercice
- **Retenue** : (a), trois champs facultatifs, migration d'identité ; `mainCount` absent = 3. La version de l'utilisateur est relue à chaque reconstruction.
- **Écartée nommée** : (b), où un exercice masqué faute de matériel serait perdu ; (c), plus lourd pour la même information, les principaux étant toujours en tête.

## D-43 — La composition passe avant le re-test, qui prend le schéma v7
- **Date** : 2026-12-24 · **Statut** : validée fluideadmin (24/12) — « ok pour les deux »
- **Contexte** : D-35 plaçait le re-test (v6) juste après A02.
- **Options** : composition d'abord · re-test d'abord
- **Retenue** : composition d'abord : le re-test doit porter sur les exercices réellement faits. Précise D-35, dont le reste tient.
- **Écartée nommée** : re-test d'abord, à reprendre ensuite pour les séances composées.

## D-44 — Règle de recalage du re-test : jamais de recul sur un bon résultat
- **Date** : 2026-12-25 · **Statut** : validée fluideadmin (25/12) — « ok validé! », sur le plan S15
- **Contexte** : le re-test appliquait la règle du bilan, faite pour quelqu'un dont on ne sait rien. Essai : 3 × 11 pompes et un max de 13 donnaient un objectif de 9 ; en mode prudent, un barreau perdu à chaque re-test.
- **Options** : (a) règle propre au re-test, qui part du niveau actuel · (b) garder la règle du bilan · (c) ne jamais baisser, quel que soit le résultat
- **Retenue** : (a). Max au moins égal à l'objectif : il ne baisse jamais. Max d'au moins deux fois le haut de la fourchette : un barreau de plus, sauf en mode prudent. Max sous l'objectif : règle du bilan, sans la pénalité du mode prudent. Non sourcé, à relire par un coach.
- **Écartée nommée** : (b), qui fait reculer des gens qui progressent ; (c), qui laisserait trop dur un programme après une vraie baisse.

## D-45 — Re-test : quoi, quand, et la question santé
- **Date** : 2026-12-25 · **Statut** : validée fluideadmin (25/12) — « ok validé! », sur le plan S15
- **Contexte** : D-35 prévoit l'option « Re-test » à côté de A et B ; depuis D-41, une séance composée peut ne plus contenir un exercice du bilan.
- **Options** : retester les échelles du bilan · toutes les échelles travaillées (jusqu'à 14) · une par famille, prise dans les séances réelles
- **Retenue** : une par famille (celle du bilan si elle est travaillée, sinon la première de la famille dans A puis B), plus les figures travaillées ; variante en cours ; chaque test peut être passé. Proposé à l'Accueil après 6 semaines sans être présélectionné, et toujours accessible dans Réglages. Une question santé avant de commencer : si oui, pas de test maximal, avis médical conseillé et bilan proposé.
- **Écartée nommée** : les échelles du bilan telles quelles, parfois plus travaillées ; toutes les échelles, trop long.

## D-46 — Schéma v7 : re-tests à part de l'historique
- **Date** : 2026-12-25 · **Statut** : validée fluideadmin (25/12) — « ok validé! », sur le plan S15
- **Contexte** : les résultats du re-test ne sont stockés nulle part (D-35), et iOS peut fermer l'app pendant un repos.
- **Options** : (a) `retests` et `activeRetest` à côté de l'historique · (b) une séance d'un type spécial dans l'historique
- **Retenue** : (a). `retests` garde la date, la variante, le max, le niveau avant et après ; `activeRetest` permet la reprise. Migration v6 → v7 : liste vide et `null`. Un re-test compte comme une séance dans la semaine et le calendrier ; le dernier max s'affiche dans la fiche de progrès, hors courbe et hors records.
- **Écartée nommée** : (b), qui fausserait l'alternance A/B, les records et les courbes : un max unique ne se compare pas à une série de travail.

## D-47 — Rythme : découpage Haut / Bas à 5 ou 6 séances, durée de 75 min, rythme modifiable
- **Date** : 2026-12-25 · **Statut** : validée fluideadmin (25/12) — « plan validé », sur le plan S16
- **Contexte** : des pratiquants s'entraînent presque chaque jour ; le bilan s'arrête à 4 séances et 60 min. A et B travaillent chacune tout le corps : les enchaîner 5 ou 6 jours laisse peu de récupération.
- **Options** : A/B enchaînées · Haut 1, Bas 1, Haut 2, Bas 2 · poussée / tirage / jambes
- **Retenue** : 2 à 4 séances, A/B inchangées ; 5 ou 6, le cycle Haut / Bas, sans 7. Durée : 75 min en plus, pas 90 ; l'app dit quand le matériel ne remplit pas la durée. Rythme modifiable dans Réglages, progression gardée. Changements de rythme datés pour juger chaque semaine sur son objectif, avec version de schéma. Avertissement sans blocage pour les débutants et le mode prudent. Non sourcé.
- **Écartée nommée** : A/B enchaînées (récupération) ; poussée / tirage / jambes (trop peu de tirages sans matériel) ; 90 min, que presque aucun matériel ne remplit.

## D-48 — Le catalogue sans matériel passe avant le rythme
- **Date** : 2026-12-25 · **Statut** : validée fluideadmin (25/12) — « Enrichir le catalogue »
- **Contexte** : mesure S16, prise de muscle sans matériel : les séances Haut plafonnent à 29 min et 3 exercices pour un débutant, 35 min et 4 exercices s'il fait des pompes.
- **Options** : assumer des séances courtes · réserver 5 et 6 séances au matériel · remplir avec du gainage · enrichir le catalogue d'abord
- **Retenue** : enrichir d'abord le haut du corps sans matériel, fiches comprises. D-47 tient et attend ; ses recettes sont sur la branche locale `rythme-seances`.
- **Écartée nommée** : assumer des séances courtes, recommandé par Claude ; le remplissage par du gainage, sans gain pour le haut du corps.

## D-49 — Haut du corps sans matériel : trois échelles, cases en fin de A et B, schéma v8
- **Date** : 2026-12-25 · **Statut** : validée fluideadmin (25/12) — « ok plan validé », sur le plan catalogue S16
- **Contexte** : D-48. Sans matériel, le haut du corps n'a que les pompes, un tirage et les pompes piquées une fois débloquées.
- **Options** : dos au sol, triceps, touches d'épaules · dips sur chaise · tirage à la serviette dans une porte
- **Retenue** : les trois premières, quatre barreaux chacune ; cases en fin de A et B, remplies s'il reste du temps ; schéma v8 en migration d'identité (D-39), le rythme (D-47) prendra la v9. Ordre des barreaux non sourcé, à relire par un coach.
- **Écartée nommée** : dips sur chaise (épaule en position contraignante) ; serviette dans une porte (risque de chute).

## D-50 — Pas de touches d'épaules face au mur
- **Date** : 2026-12-26 · **Statut** : validée fluideadmin (26/12) — « ok retire les touches d'épaules face au mur »
- **Contexte** : quatrième barreau de l'échelle de D-49. La progression y mène sans vérifier que la personne tient en équilibre ; seule la fiche prévenait.
- **Options** : garder avec l'avertissement · retirer avant la mise en ligne
- **Retenue** : retirer. L'échelle s'arrête aux pieds surélevés ; un barreau peut être rajouté en fin d'échelle sans migration (D-19). Précise D-49, dont le reste tient.
- **Écartée nommée** : garder avec l'avertissement, qui repose sur une fiche que tout le monde n'ouvre pas.

## D-51 — Changer de découpage efface les séances composées
- **Date** : 2026-12-26 · **Statut** : validée fluideadmin (26/12) — « ensuite ok », sur le plan S17
- **Contexte** : D-47 ne disait pas ce que deviennent les séances gardées (D-41) quand on passe de A/B à Haut / Bas, ou l'inverse.
- **Options** : effacer après confirmation · convertir A/B en Haut / Bas · les conserver pour un retour
- **Retenue** : effacer, avec un avertissement et un bouton qui le dit. Progrès gardés. Entre 2 et 4 séances, ou entre 5 et 6, rien n'est effacé.
- **Écartée nommée** : convertir, qui oblige à deviner l'intention ; conserver, qui alourdit le schéma.

## D-52 — Âge et sexe de la personne au bilan
- **Date** : 2026-12-26 · **Statut** : validée fluideadmin (26/12) — « ok pour l'âge seul »
- **Contexte** : demande de fluideadmin (25/12, redite le 26/12) : segmenter homme / femme et demander l'âge. Aujourd'hui, le départ vient des tests max, ou du premier barreau sans test.
- **Options** : (a) tranche d'âge seule · (b) âge et sexe, avec des programmes différents · (c) rien
- **Recommandation de Claude** : (a), avec une tranche plutôt qu'une date de naissance, pour régler la prudence (départ, vitesse de progression, moins de 18 ans, seniors). Pas de sexe : les tests mesurent déjà la force de chacun, et un réglage par sexe ajouterait une moyenne à une mesure. À sourcer avant de coder ; schéma v10.
- **Retenue** : (a). Les différences d'objectifs et d'affinités, avancées par fluideadmin pour le sexe, passent en D-53.

## D-53 — Accent du programme choisi par la personne
- **Date** : 2026-12-26 · **Statut** : validée fluideadmin (26/12) — « ok ça me va! »
- **Contexte** : fluideadmin (26/12) : « les objectifs sont assez différents, et les affinités des exercices diffèrent aussi » entre hommes et femmes. L'objectif est déjà demandé au bilan ; aucune zone du corps ni préférence d'exercice ne l'est.
- **Options** : (a) demander le sexe et en déduire l'accent · (b) demander l'accent à tous : équilibré, haut du corps, jambes et fessiers, gainage · (c) rien, « Modifier » suffit
- **Recommandation de Claude** : (b), avec « équilibré » par défaut. L'accent ajoute des séries ou un exercice, sans retirer une famille.
- **Retenue** : (b). Le profil type homme / femme, maintenu par fluideadmin, est porté par D-54.

## D-54 — Profil type homme et profil type femme
- **Date** : 2026-12-26 · **Statut** : validée fluideadmin (26/12) — « ok je valide D-54 »
- **Contexte** : fluideadmin (26/12) : « je maintiens que c'est bien d'avoir un profil type homme et un profil type femme » ; la personne se sentira plus concernée et mieux considérée. Revient sur la partie « pas de sexe » de D-52.
- **Options** : (a) le profil fixe le programme · (b) le profil présélectionne l'accent (D-53), visible et modifiable · (c) le sexe est demandé sans effet
- **Recommandation de Claude** : (b), question facultative (femme, homme, ne pas répondre). Niveau de départ et progression restent ceux des tests. Contenu des deux profils à écrire et à sourcer avant le code.
- **À écarter** : (c), qui ferait croire à une adaptation inexistante.
- **Retenue** : (b). Remplace la partie « pas de sexe » de D-52, dont le reste tient.

## D-55 — Effets de la tranche d'âge
- **Date** : 2026-12-27 · **Statut** : validée fluideadmin (27/12) — « ok validé! », sur le plan S18
- **Contexte** : D-52 demande une tranche d'âge sans dire ce qu'elle change. Sources lues : OMS (page « Physical activity » : 5-17, 18-64, 65 et plus) et PMC3445252 (musculation des jeunes : encadrement, pas de maximum avant maturité osseuse, pas d'échec).
- **Options** : pour les mineurs, refuser · accepter sous encadrement déclaré · ne rien changer
- **Retenue** : moins de 18 ans : encadrement par un adulte confirmé, pas d'objectif Force, ni test max ni re-test, départ en bas de la fourchette de la variante maîtrisée. 18 à 64 ans : rien. 65 ans et plus : mode prudent, et un exercice d'équilibre à l'échauffement. Vitesse de progression inchangée, faute de chiffre sourcé.
- **Écartée nommée** : refuser les mineurs, plus strict ; une case cochée ne prouve pas l'encadrement, c'est assumé.
- **Limite** : le mode prudent à 65 ans est un choix de prudence, pas un chiffre sourcé.

## D-56 — Mécanique de l'accent, contenu des profils, sexe non enregistré
- **Date** : 2026-12-27 · **Statut** : validée fluideadmin (27/12) — « ok validé! », sur le plan S18
- **Contexte** : D-53 et D-54 laissaient à écrire l'effet de l'accent et le contenu des profils. Sources (résumés lus) : Nuzzo 2023, PMID 36696264 : préférence moyenne des femmes pour le bas du corps, des hommes pour le haut ; Refalo 2025, PMID 40028215 : gains de muscle relatifs semblables.
- **Options** : enregistrer le sexe · ne garder que l'accent choisi
- **Retenue** : les complémentaires de la zone entrent en premier dans la séance, et prennent en premier les séries en plus ; aucune famille de la séance équilibrée ne disparaît. Femme → jambes et fessiers, homme → haut du corps, sans réponse → équilibré ; présélection visible et modifiable. Le sexe n'est pas enregistré : l'accent choisi, il ne sert plus. Précise D-54.
- **Écartée nommée** : enregistrer le sexe, donnée personnelle sans usage.

## D-57 — Schéma v10 : tranche d'âge et accent
- **Date** : 2026-12-27 · **Statut** : validée fluideadmin (27/12) — « ok validé! », sur le plan S18
- **Contexte** : D-55 et D-56 ajoutent deux champs au bilan et au programme.
- **Options** : champs facultatifs · valeurs écrites par la migration
- **Retenue** : `ageBracket` et `accent` facultatifs. Absents : adulte et équilibré, comme avant ; la migration n'invente rien et ne change que le numéro.
- **Écartée nommée** : écrire « adulte » à la migration, qui affirmerait un âge jamais demandé.

## D-58 — Accent sans effet : exercices de jambes sans matériel, plafond de séries inchangé
- **Date** : 2026-12-27 · **Statut** : validée fluideadmin (27/12) — « j'irai plutôt vers (c) », puis « ok validé! » sur le plan des trois échelles
- **Contexte** : une fois les plafonds atteints (4 séries en principal, 3 en complémentaire), l'accent n'ajoute rien. Mesuré en prise de muscle : jambes sans effet sans matériel dès 45 min, ni à 75 min avec barre et haltères.
- **Options** : (a) en rester là, l'écran le dit · (b) une série de plus par exercice de la zone · (c) ajouter des exercices de jambes au catalogue
- **Recommandation de Claude** : (b), sauf pour les moins de 18 ans et le mode prudent. Jambes à 45 min : 14 → 18 séries sur le cycle A + B sans matériel. Chiffre non sourcé, à faire relire par un coach.
- **Retenue** : (c), meilleure que (b) à la mesure (14 → 19). Trois échelles de quatre barreaux : fentes latérales, côté de hanche, mollets ; en fin de A, B, Bas 1 et Bas 2, s'il reste du temps. Elles rejoignent le schéma v10, pas encore poussé (D-39). Ordre des barreaux non sourcé, à relire par un coach.
- **Écartée nommée** : (b), qui aurait changé le volume par exercice sans source.

## D-59 — Revisite visuelle avant le jeu, audit A03 reporté juste avant le code du jeu
- **Date** : 2026-12-27 · **Statut** : validée fluideadmin (27/12) — « parfait, on est ok »
- **Contexte** : audit dû (5/5), jugé trop tôt par fluideadmin (« ça fait tôt pour l'audit je trouve ») ; fluideadmin rappelle sa demande de revisite visuelle, faite en partie en S06 et absente de la feuille de route. Composition, re-test, rythme et accent ajoutés depuis sans revue d'ensemble.
- **Options** : (a) audit A03, puis jeu · (b) règles du jeu, audit, code du jeu · (c) revisite visuelle, règles du jeu, audit, code du jeu
- **Retenue** : (c). S19 : revisite visuelle (captures, diagnostic, maquettes validées avant tout code, puis écran par écran, sans toucher au moteur, aux données ni aux dépendances) et question des séries des mineurs. S20 : règles du jeu, sans code. S21 : audit A03, puis code du jeu. La cadence de 5 (D-33) ne change pas : le retard se lit au compteur.
- **Écartée nommée** : (a), qui auditerait avant que les règles du jeu existent et poserait l'avatar sur une interface non revue.

## D-60 — Moins de 18 ans : deux séries par exercice
- **Date** : 2026-12-27 · **Statut** : validée fluideadmin (27/12) — « ok tout validé! », sur le plan S19
- **Contexte** : D-55 laissait aux mineurs les séries des adultes (2 à 4). PMC3445252 : « Youth strength training programs should start with 1 to 2 sets per exercise ».
- **Options** : une série · deux séries · ne rien changer
- **Retenue** : deux séries partout, figures et tours de circuit compris, jamais plus. Le temps libre n'est pas rempli par des séries ; l'écran le dit. Complète D-55.
- **Écartée nommée** : une série, qui donne peu de pratique du geste.
- **Limite** : la source parle du début de la pratique ; l'app ne distingue pas un ado déjà entraîné.

## D-61 — Direction visuelle de la refonte
- **Date** : 2026-12-27 · **Statut** : validée fluideadmin (27/12) — « parfait on part sur la piste 1 ! »
- **Contexte** : fluideadmin, « je voudrai juste quelque chose de plus élégant et d'un peu moins brut » (27/12). Captures : cartes de même poids partout, treize cartes à la suite dans Progrès, cinq gros boutons dans Réglages.
- **Options** : (a) « le soleil » : silhouette et dégradé de l'icône, police Archivo large · (b) « sobre » : presque monochrome, filets fins, chiffres légers
- **Retenue** : (a). Identité tirée de l'icône, place de l'avatar prévue. Police Archivo (licence OFL) embarquée dans l'app, sous-ensemble latin de 90 Ko, mise en cache hors ligne : nommée dans la question posée. Règles dans `CHARTE.md`.
- **Écartée nommée** : (b), plus passe-partout, avatar réduit à une vignette.

## D-62 — Toute l'échelle visible dans la fiche de progrès, en consultation seule
- **Date** : 2026-12-27 · **Statut** : validée fluideadmin (27/12) — « oui c'est simplement à titre consultatif, évidemment »
- **Contexte** : fluideadmin, « on ne peut pas visualiser les autres niveaux d'un exercice » (27/12). La fiche ne montrait que le niveau courant et les variantes déjà faites.
- **Options** : liste en consultation · liste permettant de changer de niveau · ne rien changer
- **Retenue** : la fiche liste tous les niveaux, du plus dur au plus facile : passés avec record, courant avec la condition pour monter, à venir, matériel manquant nommé. Toucher un niveau ouvre « Comment faire ». Remplace la section « Variantes précédentes » (D-34).
- **Écartée nommée** : changer de niveau à la main, qui touche à la progression et rejoint « trop facile / trop dur » (reporté).
- **Limite** : les échelles verrouillées (muscle-up, front lever) restent hors de Progrès ; à revoir avec le jeu.

## D-63 — Contenu et cohérence sportive avant le jeu
- **Date** : 2026-12-28 · **Statut** : validée fluideadmin (28/12) — « ok pour l'audit sportif et le vocabulaire en S20. et "Priorité" c'est bien, ok. »
- **Contexte** : fluideadmin demande, « avant d'attaquer les règles du jeu », d'étoffer la bibliothèque, puis un audit sportif, puis une revue du vocabulaire (« accent » est peu employé ; il propose « axe principal »). Décale S20 et S21 de D-59.
- **Options** : (a) bibliothèque, audit sportif, vocabulaire · (b) audit sportif et vocabulaire, puis bibliothèque guidée par l'audit
- **Retenue** : (b). S20 : audit sportif et vocabulaire. La bibliothèque suit, puis les règles du jeu. Dans les textes affichés, « accent » devient « priorité » (à faire en S20).
- **Pourquoi** : une échelle en ligne ne s'allonge qu'en fin (D-19) : un barreau mal placé avant l'audit ne se corrige plus simplement. L'audit dit aussi quels muscles manquent, donc quoi ajouter.

## D-64 — Suites de l'audit sportif : P1 à P4, vocabulaire
- **Date** : 2026-12-28 · **Statut** : validée fluideadmin (28/12) — « ok P1 à P4 validés, on applique toutes les lignes du tableau »
- **Contexte** : `AUDITS/SPORT-01.md` : aucun vrai tirage pour un débutant sans haltères, échelle `hinge` qui mélange fessiers et ischios, échelle non testée au bilan.
- **Options** : propositions P1 à P9 du rapport
- **Retenue** : P1 (tirage débutant sans table), P2 (élastiques ou anneaux en direct), P3 (ischios sans matériel, échelle à part), P4 (niveau de charnière demandé au bilan), à faire à la prochaine session. Vocabulaire, fait en S20 : « niveau », « nouveau test », « exercices complémentaires », « répétitions », « fessiers et ischios », priorité « Aucune », « soulevé de terre roumain » (P5).
- **Conséquence** : P1 et P3 créent des échelles, donc un schéma v11. Un exercice haltères se compare désormais par sa charge seule, plus par son nom : le renommer ne coupe pas ses records.
- **En attente** : P6 à P9, sans réponse à ce jour.

## D-65 — S21 : P1 à P4 et bibliothèque étoffée, dans un seul schéma v11
- **Date** : 2026-12-28 · **Statut** : validée fluideadmin (28/12) — « ok parfait. on cloture alors », en réponse à la question « S21 réunit P1 à P4 et ces ajouts dans un seul schéma v11 ? »
- **Contexte** : fluideadmin veut étoffer la bibliothèque ; P1 et P3 créent déjà des échelles, donc un nouveau schéma.
- **Options** : tout en S21 · P1 à P4 d'abord, bibliothèque dans une session et un schéma de plus
- **Retenue** : tout en S21. Pistes, une vingtaine de mouvements : tirage à la serviette ; ischios sans matériel ; bas du dos (bird dog, Superman, extensions au sol) ; biceps (élastique, anneaux, serviette) ; épaule latérale (élastique, bouteille d'eau) ; haltères (oiseau, curl marteau, hip thrust, squat bulgare, mollets, pull-over). La liste exacte est à valider avant tout code. Si la session déborde : P1 à P3, puis bibliothèque, puis P4.
- **Écartée nommée** : deux sessions et deux schémas pour le même chantier.

## D-66 — Liste de S21 : 22 mouvements, sac à dos plutôt que serviette dans une porte
- **Date** : 2026-12-28 · **Statut** : validée fluideadmin (28/12) — « ok parfait, tu peux dérouler », sur la liste, les changements du moteur et le schéma v11
- **Contexte** : D-65 demandait une liste exacte avant tout code. P1 de SPORT-01 reprenait la serviette dans une porte, écartée par D-49 pour risque de chute, sans le signaler.
- **Options** : serviette dans une porte · sac à dos lesté
- **Retenue** : le sac. Six échelles (tirage au sac, ischios sans matériel, bas du dos, biceps au sac, biceps élastique, épaules aux bouteilles d'eau) et six exercices haltères. Le Superman n'est plus un tirage : il garde sa place dans l'échelle (D-19), et un remplaçant tient la case jusqu'au rowing sous table. Niveau de fessiers et ischios demandé au bilan, sans test max. Ordre des niveaux non sourcé, sauf en partie les ischios.
- **Écartée nommée** : la serviette dans une porte (D-49 tient toujours) ; curl aux anneaux et élévation latérale à l'élastique, déjà couverts.

## D-67 — À 30 min, le gainage passe avant la charnière en séance A
- **Date** : 2026-12-28 · **Statut** : validée fluideadmin (28/12) — « ok D-67 validée, on garde le gainage avant »
- **Contexte** : le rowing à un bras (D-66) prend le double de temps. En prise de muscle à 30 min, il faisait disparaître tout gainage de la semaine (12 cas sur 900 mesurés).
- **Options** : gainage servi en premier parmi les complémentaires · rowing à deux mains en premier niveau · laisser ainsi
- **Retenue** : la première, déjà dans le code (`servedFirst`) ; l'ordre d'exécution ne change pas et la séance B garde sa charnière. Effet de bord : à 30 min, certaines séances A avec haltères échangent leur charnière contre du gainage.
- **Écartée nommée** : deux mains en premier niveau, plus dur pour le dos d'un débutant.

## D-68 — Le jeu sort de la v1, l'audit A03 passe devant
- **Date** : 2026-12-30 · **Statut** : validée fluideadmin (30/12) — « ok parfait on part là dessus »
- **Contexte** : fluideadmin doute (30/12) : « un contenu que beaucoup d'utilisateurs n'auront pas forcément envie de voir ». La demande venait d'un seul testeur ; records, courbes, semaines tenues et re-test sont arrivés depuis.
- **Options** : campagne solo · jeu désactivable · silhouette qui évolue · sortir le jeu de la v1
- **Retenue** : sortir le jeu (avatar et campagne). Remplace D-26, le lot 4 de D-27 et la place du jeu dans D-59. La silhouette reste comme identité visuelle (D-61). L'audit A03 vient maintenant. Le garde-fou de D-26 demeure : ne valoriser que la progression réelle et la régularité, jamais le volume brut.
- **Écartée nommée** : le jeu désactivable, même coût pour moins de monde. Les médailles demandées le même jour ne sont pas tranchées ici : elles auront leur propre D-nn.

## D-69 — Import sûr : essayé en mémoire, données remplacées copiées, écran de secours
- **Date** : 2026-12-30 · **Statut** : validée fluideadmin (30/12) — « ok validé, on déroule dans cet ordre », sur P1 à P5 d'A03
- **Contexte** : un fichier abîmé à l'intérieur était accepté, écrasait l'historique, puis empêchait l'app de démarrer (A03, n°2).
- **Options** : essai en mémoire et copie · validation de chaque champ · ne rien faire
- **Retenue** : la première, avec un écran de secours (relancer, annuler l'import, exporter les données brutes, repartir de zéro). Pas de changement de schéma ; une clé de stockage en plus, `fluide:before-import`.
- **Écartée nommée** : la validation de chaque champ, longue et à refaire à chaque schéma.

## D-70 — Trois phrases de sécurité
- **Date** : 2026-12-30 · **Statut** : validée fluideadmin (30/12) — même message que D-69
- **Contexte** : la réserve de 2 répétitions n'était plus visible pendant la série depuis la refonte (A03, n°4) ; P6 et P9 de SPORT-01 attendaient depuis S20.
- **Options** : écrire les trois phrases · laisser la réserve dans la fiche
- **Retenue** : la réserve sous l'objectif à chaque série ; pompes inclinées « à hauteur de hanche ou plus » ; un jour de repos entre deux séances quand c'est possible, jusqu'à 4 séances par semaine.
- **Écartée nommée** : la fiche seule, que tout le monde n'ouvre pas (même motif que D-50).

## D-71 — Douze médailles d'assiduité et de progression, jamais perdues
- **Date** : 2026-12-30 · **Statut** : validée fluideadmin (30/12) — même message que D-69
- **Contexte** : fluideadmin veut « valoriser la régularité » (30/12) ; une séance manquée ramenait 20 semaines tenues à 1 (A03, n°3).
- **Options** : petite collection calculée sur l'historique · points et rangs · série de semaines améliorée, sans médaille
- **Retenue** : la première. Première séance ; 1, 4, 12, 26 et 52 semaines tenues au total ; retour après 14 jours ; 1, 5 et 15 niveaux montés ; premier sommet d'échelle ; premier nouveau test. Rien pour le volume, les records ou les séances en plus. Sur l'Accueil, « au total » remplace « d'affilée ». Un seuil en ligne peut baisser, jamais monter.
- **Écartée nommée** : points et rangs, qui ramènent le jeu sorti par D-68 et poussent au volume.

## D-72 — Suivi allégé : `proposée` modifiable, documentation groupée à la clôture
- **Date** : 2026-12-30 · **Statut** : validée fluideadmin (30/12) — même message que D-69
- **Contexte** : 53 % des commits ne touchaient pas l'app (A03, sonde 7) ; D-58, D-61 et D-63 avaient été retouchées avant leur validation, contre la règle.
- **Options** : adapter la règle à l'usage · la faire respecter telle quelle
- **Retenue** : dans ce dépôt, une entrée `proposée` peut être réécrite jusqu'à sa validation, jamais après. Les commits de documentation se groupent à la clôture.
- **Écartée nommée** : la règle stricte, qui protège un texte que personne n'a encore validé.
