# ETAT — fluide.training
> **Dernière mise à jour** : 2026-12-28 (S21) · **Sondé par audit** : A02 (2026-12-23) · **Sessions depuis dernier audit** : 8/5

## Phase en cours
Construction v1, refonte en quatre lots (D-27) : lots 1 à 3 faits, reste le jeu.
- **Marche, essayé sur iPhone** (déclarations de fluideadmin, K1 à K9) : bilan, programme A/B, séance avec échauffement et retour au calme, remplacement et retrait du jour, fiches « Comment faire », matériel modifiable, export et import, thèmes, records et courbes dans Progrès.
- **Poussé le 24/12, essayé sur iPhone** (K10, déclaration de fluideadmin du 25/12) : composer sa séance pour le jour ou pour de bon (D-41), schéma v6 (D-42).
- **Éprouvé le 26/12** (K4, déclaration de fluideadmin) : une séance annoncée à 45 min tient en 45 min.
- **Jamais éprouvé** : Android, la première séance en moins de 10 minutes, les séances avec haltères.
- **Poussé le 25/12, vu seulement dans Chrome** : le re-test (D-44, D-45), schéma v7 (D-46). En ligne ; essai sur iPhone à faire (K13).
- **Poussé le 26/12, en ligne** : trois échelles du haut du corps sans matériel et schéma v8 (D-49) ; jamais vues à l'écran ni essayées (K14).
- **Poussé le 26/12, en ligne, vu seulement dans Chrome** : rythme des séances (D-47, D-51), schéma v9 : cycle Haut / Bas à 5 ou 6 séances, 75 min, rythme modifiable dans Réglages (K15).
- **Poussé le 27/12, en ligne, vu seulement dans Chrome** : tranche d'âge (D-55), accent et profils (D-56), trois échelles de jambes sans matériel (D-58), schéma v10 (D-57). K16.
- **Poussé le 27/12, en ligne, vu seulement dans Chrome** : refonte visuelle de tous les écrans (D-61), échelle complète dans la fiche de progrès (D-62), deux séries par exercice avant 18 ans (D-60). K17 : lisibilité à un mètre, soleil du repos, police hors ligne sur l'iPhone.
- **Poussé le 28/12, en ligne (13d39f7, déclaration de fluideadmin), vu seulement dans Chrome** : vocabulaire de l'écran (D-63, D-64) ; un exercice haltères renommé garde ses records.
- **Commité le 28/12, pas encore poussé à la clôture de S21, vu seulement dans Chrome** : tirage au sac à dos, ischios sans matériel, bibliothèque, niveau de fessiers et ischios au bilan, schéma v11 (D-66). K18.
- **Alertes GitHub `glob` et `minimatch`** (relevé le 28/12, S21) : outils de build seulement, 0 faille en production (`npm audit --omit=dev`). Aucun correctif en amont : `vite-plugin-pwa` 2.0.0 et `workbox-build` 7.4.1 sont déjà les dernières versions. Ne pas lancer `npm audit fix --force`, qui rétrograderait `vite-plugin-pwa` en 1.1.0. À revérifier à chaque ouverture.
- **En ligne** : https://fluidecmpny.github.io/fluide-training/, mis à jour à chaque push de fluideadmin.

## Carte des fichiers
| Fichier | Rôle (une ligne) | Pièce |
|---|---|---|
| MANDAT.md | Cap produit : vision, périmètre v1, refonte en quatre lots (D-27), garde-fous | MANDAT.md · « Un avatar progresse avec le pratiquant » |
| CLAUDE.md | Consignes locales : stack, arborescence, règles, tests | CLAUDE.md · « Le moteur est pur » |
| DECISIONS.md | Registre des décisions structurantes | DECISIONS.md · « Registre append-only des décisions structurantes » |
| PASSATIONS/ | Passations datées, une par session | PASSATIONS/S01.md · « PASSATION — S01 → S02 » |
| AUDITS/ | Audits à mandat inversé, un fichier par audit (skill audit-de-projet) | AUDITS/A01.md · « Ce qui a avancé sur le produit » |
| AUDITS/SPORT-01.md | Audit du contenu sportif (D-63) : séries par muscle, ordre des échelles, alternance, propositions P1 à P9 | SPORT-01.md · « Débutant sans haltères : aucun tirage » |
| CHARTE.md | Règles visuelles (D-61) : couleur, lettres, formes, écran | CHARTE.md · « L'orange veut dire deux choses » |
| package.json | Scripts et dépendances (D-03, TypeScript en 6.x) | package.json · « "typescript": "^6.0.3" » |
| src/lib/catalog/catalog.ts | Échelles de progression et exercices haltères (données), dont sept échelles d'accessoires facultatifs (D-29), trois du haut du corps (D-49) et trois des jambes (D-58) sans matériel, six de S21 dont le tirage au sac à dos (D-66) ; échelles existantes allongées en fin seulement (D-19) | catalog.ts · « existing ladders only grow at the end » |
| src/lib/catalog/howto.ts | Fiches « Comment faire » par barreau, exercice haltères ou exercice d'échauffement (données, D-28) ; complétude gardée par catalog.test.ts | howto.ts · « Looked up at display time, never stored » |
| src/lib/catalog/sessions.ts | Recettes des séances A/B et du cycle Haut / Bas (D-47), exercices d'échauffement et de retour au calme (données, D-18) ; cases et échauffements des accessoires (D-29), charnière kettlebell en tête de case en séance A (D-31), cases « s'il reste du temps » en fin de séance (D-49), choix sans haltères et gainage servi d'abord (D-66, D-67) | sessions.ts · « Session recipes and warm-up / cool-down drills » |
| src/lib/engine/rules.ts | Tous les paramètres chiffrés du moteur | rules.ts · « Every number that shapes a programme lives here » |
| src/lib/engine/types.ts | Types du domaine | types.ts · « Core domain types shared by the catalog » |
| src/lib/engine/screening.ts | Dépistage santé : clear / caution / refer | screening.ts · « Not a medical device » |
| src/lib/engine/catalogQueries.ts | Lectures du catalogue filtrées par matériel (D-06), fiche d'un exercice du programme avec variantes voisines (D-28) | catalogQueries.ts · « Read-only helpers over the catalog, aware » |
| src/lib/engine/placement.ts | Placement sur l'échelle à partir d'un test max ; barreau ramené au faisable quand du matériel est retiré (D-29) | placement.ts · « turns a max test into a starting point » |
| src/lib/engine/generate.ts | Génération du programme (recettes A/B remplies selon la durée), prescriptions, mise à jour des anciens programmes, changement de matériel (D-29) et de rythme (D-47, D-51), séance suivante après la dernière faite (D-31), reprise des séances gardées (D-41) | generate.ts · « Changes the equipment of a programme without » |
| src/lib/engine/layout.ts | Blocs, supersets, circuit (entier ou final, D-25), séries, repos et durée estimée d'une séance ; ordre des séries partagé avec le déroulé ; retrait du jour (D-31) | layout.ts · « Session layout and duration model (D-18) » |
| src/lib/engine/compose.ts | Composer sa séance (D-41) : choix possibles par famille, ajout, séance gardée ou rendue au moteur, familles absentes | compose.ts · « the user starts from the proposed one » |
| src/lib/engine/warmup.ts | Choix des exercices d'échauffement et de retour au calme selon la séance et le matériel (D-29) | warmup.ts · « Warm-up and cool-down for a session (D-18) » |
| src/lib/engine/progress.ts | Double progression après une séance | progress.ts · « what happens to an exercise after a session » |
| src/lib/engine/retest.ts | Re-test (toutes les 6 semaines) : choix des tests (D-45), règle de recalage (D-44), liste des tests max passés | retest.ts · « recalibrates the tested ladders against fresh max tests » |
| src/lib/engine/records.ts | Records par variante ou par charge, records battus par une séance, série de points de la courbe ; calculés sur l'historique, rien de stocké (D-35) | records.ts · « A record compares like with like » |
| src/lib/engine/stats.ts | Statistiques pures : semaine, mois, semaines tenues (chacune jugée sur son objectif, D-47), état de chaque exercice | stats.ts · « Training statistics for the dashboard and the exercise list » |
| src/lib/engine/index.ts | API publique du moteur, seul point d'import pour l'interface | index.ts · « UI code imports from here only » |
| src/lib/engine/*.test.ts, catalog.test.ts | Tests du moteur, dont une simulation sur 4 semaines | simulation.test.ts · « four weeks of simulated training » |
| src/lib/session/flow.ts | Ordre des séries (enchaînées ou circuit), repos calculé sur l'horodatage, prescriptions de la séance en cours (liste du jour si retouchée), avant la première série = échauffement (D-31) | flow.ts · « the order in which sets are performed » |
| src/lib/session/finish.ts | Clôture de séance : passe les résultats au moteur, crée l'entrée d'historique | finish.ts · « feeds every exercise result to the engine » |
| src/lib/session/retest.ts | Déroulé du re-test : max ou test passé, repos, résultats avant/après (D-46) | session/retest.ts · « one max set per test, a rest in between » |
| src/lib/session/types.ts | Types séance en cours et historique | types.ts · « Types for an in-progress or finished training session » |
| src/lib/storage/storage.ts | Seul accès au stockage : schéma v11 (re-tests à part, D-46 ; nouveaux exercices, D-49 ; objectifs de semaine datés, D-47 ; tranche d'âge et accent, D-57 ; exercices de S21 et niveau sans test max, D-66), migrations v1 → v11, copie du texte stocké avant migration, export/import JSON, règle du rappel d'export | storage.ts · « v2 → v3 (D-24): settings gain the date » |
| src/lib/theme.ts | Choisit la palette (Auto suit le téléphone) et l'applique à la page ; testé par theme.test.ts | theme.ts · « Auto follows the phone; anything else » |
| src/lib/app.svelte.ts | État réactif de l'app, sauvegardé après chaque changement ; met à jour un ancien programme au lancement, jamais pendant une séance | app.svelte.ts · « Never during a session » |
| src/lib/app.test.ts | Tests du chemin de mise à jour des données déjà stockées sur un téléphone | app.test.ts · « the upgrade path of a phone » |
| src/lib/platform.ts | Date locale, détection iOS/installée, wake lock, bip de fin de repos, remise du fichier d'export (partage, sinon téléchargement) | platform.ts · « Everything here degrades gracefully » |
| src/lib/backup.ts | Export et import vus de l'interface : relie l'état, le format stocké et le navigateur (D-22) | backup.ts · « Export / import flow shared by the settings » |
| src/screens/*.svelte | Écrans : InstallGuide, Bilan, Home (aujourd'hui, D-34), Exercises (onglet « Progrès » : calendrier et liste, D-34), Settings, Session, Summary (records battus, D-35), Retest et RetestSummary (D-45) | InstallGuide.svelte · « Shown BEFORE the bilan (D-08) » |
| src/components/SunFigure.svelte | La silhouette devant le soleil, place du futur avatar (Accueil, fin de séance) | SunFigure.svelte · « The app's signature (D-61) » |
| src/components/RestSun.svelte | Décompte du repos, le soleil se couche (séance, re-test) | RestSun.svelte · « the sun sets as the rest runs out » |
| src/assets/archivo-latin.woff2 | Police Archivo embarquée ; licence dans public/archivo-OFL.txt | app.css · « Archivo variable, latin subset » |
| src/components/Stepper.svelte | Saisie −/+ grand format | Stepper.svelte · « usable with sweaty fingers » |
| src/components/ImportBackup.svelte | Import d'une sauvegarde avec confirmation, dans Réglages et au premier écran du bilan | ImportBackup.svelte · « replace only on confirmation » |
| src/components/EquipmentPicker.svelte | Cases à cocher du matériel, partagées par le bilan et Réglages (D-29) | EquipmentPicker.svelte · « The optional accessories come under their » |
| src/components/RhythmPicker.svelte | Séances par semaine et durée, partagés par le bilan et Réglages (D-47) | RhythmPicker.svelte · « shared by the bilan and the settings (D-47) » |
| src/components/AccentPicker.svelte | Choix de l'accent, partagé par le bilan et Réglages (D-56) | AccentPicker.svelte · « shared by the bilan and the settings (D-56) » |
| src/components/ExercisePicker.svelte | Choix d'un exercice par famille repliable, dans « Modifier » (D-41) | ExercisePicker.svelte · « folded by family so that the list » |
| src/components/HowToSheet.svelte | Fiche « Comment faire » plein écran, ne met rien en pause (D-28) | HowToSheet.svelte · « It never pauses anything underneath » |
| src/components/ProgressSheet.svelte, ProgressChart.svelte | Fiche de progrès d'un exercice et sa courbe SVG dessinée à la main, une couleur, coupée à chaque changement de variante ou de charge (D-35) | ProgressChart.svelte · « two variants are never joined » |
| src/components/MonthCalendar.svelte | Calendrier du mois, déménagé de l'Accueil vers Progrès (D-34) | MonthCalendar.svelte · « it is the path travelled » |
| src/components/TabBar.svelte | Barre d’onglets du bas (D-13), onglet courant en mémoire seulement | TabBar.svelte · « Bottom tab bar (D-13) » |
| src/app.css | Jetons de design : palettes sombre (défaut) et claire, contrastes vérifiés par theme.test.ts | app.css · « Two palettes (D-14), orange accent from the icons » |
| src/App.svelte, src/main.ts, index.html | Aiguillage des écrans selon l’état stocké, onglets sur les écrans du programme ; meta iOS | App.svelte · « Screen routing, driven by the stored state only » |
| vite.config.ts | Config Vite + Vitest + PWA (manifest, service worker hors ligne, mise à jour D-11) | vite.config.ts · « Offline first (MANDAT): the whole app shell is precached » |
| public/ | Icônes fournies par fluideadmin (192, 512, maskable 512, sources SVG) ; la maskable sert aussi d'icône iPhone | icon.svg · « stop-color="#FF7A18" » |
| scripts/smoke.mjs | Test de fumée : parcours complet dans Chrome headless, à la main (`npm run smoke`), hors déploiement (D-37) | smoke.mjs · « deliberately NOT part of the deploy workflow » |
| .github/workflows/deploy.yml | Build + check + tests + publication GitHub Pages à chaque push sur main ; actions épinglées par SHA (D-17) | deploy.yml · « A red check or test blocks the deploy » |

## Prochaine étape validée
Essayer sur iPhone le re-test (K13), les onze nouveaux mouvements (K14) et le rythme (K15) ; essayer aussi l'âge, l'accent et les échelles de jambes (K16). Essayer la refonte visuelle (K17). S20 : audit sportif et vocabulaire faits (D-63, D-64). S21 : P1 à P4 et bibliothèque faits (D-65, D-66) ; à essayer sur iPhone (K18). Ensuite règles du jeu sans code (MANDAT, lot 4), puis audit A03 et code du jeu (D-59). Reporté sans date : trop facile / trop dur.
