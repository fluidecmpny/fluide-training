# ETAT — fluide.training
> **Dernière mise à jour** : 2026-12-20 (S10) · **Sondé par audit** : A01 (2026-12-13) · **Sessions depuis dernier audit** : 3/5

## Phase en cours
Construction v1. Moteur et catalogue testés (S01). Stockage, déroulé de séance et écrans (bilan, accueil, séance, résumé) faits en S02. S03 : PWA hors ligne et workflow de déploiement écrits ; parcours complet vérifié dans Chrome headless (hors ligne compris), toujours **sans test sur un vrai téléphone** ni déploiement effectif (dépôt GitHub pas encore créé). S04 : app renommée fluide.training (FTrainer sous l’icône), barre d’onglets Accueil · Exercices · Réglages, tableau de bord et liste d’exercices avec badge d’état, sur un moteur de statistiques pur et testé. Le 13/12 : audit de publication, historique pseudonymisé et garde-fou local (D-17), puis premier déploiement réussi sur https://fluidecmpny.github.io/fluide-training/ ; une séance de 45 min annoncée dure ~15 min en usage réel (mesure de fluideadmin). S05 : revue « coach sportif » sur la prise de position ACSM 2026 ; séances A/B remplies selon une durée estimée, supersets, catalogue enrichi (D-18, D-19) ; échauffement et retour au calme calculés mais **pas encore affichés** dans l'écran de séance. S06 : thème Sombre · Clair · Auto et accent orange (D-14, D-15), schéma de stockage v2 (D-21), trois corrections d'ergonomie ; poussé après la clôture de S06, donc la migration v1 → v2 a tourné sur de vrais téléphones. S07 : audit A01. Réception d'A01 (S08, déclaration de fluideadmin) : l'app installée sur iPhone a été vue fonctionner — bip de fin de repos, minuteur juste après veille, marche hors ligne, barre d'état en thème clair ; la mesure 45 → 15 min portait sur l'objectif Force. S08 : export, import et rappel d'export (D-22), schéma v3 (D-24) ; vus dans Chrome, **pas encore poussés ni essayés sur iPhone** (feuille de partage). Puis objectif secondaire facultatif — Figures en tête ou Circuit final — et schéma v4 avec copie des données avant migration (D-25) ; Accueil vu dans Chrome, écran du bilan **non vu** ; tout a été poussé depuis (remote à 2089ac9 au 20/12). S09 : **refonte** sur les retours d'un testeur — jeu admis au cap en campagne solo (D-26), MANDAT réécrit, ordre en quatre lots (D-27). Lot 1 fait : fiches « Comment faire » pour les 88 exercices, barreaux et exercices d'échauffement (D-28), ouvertes depuis l'écran de séance et l'onglet Exercices ; vues dans Chrome, **pas sur iPhone**, **non relues** par fluideadmin, rien de poussé. S10 : lot 1 poussé par fluideadmin (remote à 7b5459b), fiches relues sans correction. Lot 2 fait (D-29) : six accessoires facultatifs et leurs échelles, matériel modifiable dans Réglages sans refaire le bilan, schéma resté en v4 ; vu dans Chrome, **pas sur iPhone**, nouvelles fiches **non relues**, rien de poussé.

## Carte des fichiers
| Fichier | Rôle (une ligne) | Pièce |
|---|---|---|
| MANDAT.md | Cap produit : vision, périmètre v1, refonte en quatre lots (D-27), garde-fous | MANDAT.md · « Un avatar progresse avec le pratiquant » |
| CLAUDE.md | Consignes locales : stack, arborescence, règles, tests | CLAUDE.md · « Le moteur est pur » |
| DECISIONS.md | Registre des décisions structurantes | DECISIONS.md · « Registre append-only des décisions structurantes » |
| PASSATIONS/ | Passations datées, une par session | PASSATIONS/S01.md · « PASSATION — S01 → S02 » |
| AUDITS/ | Audits à mandat inversé, un fichier par audit (skill audit-de-projet) | AUDITS/A01.md · « Ce qui a avancé sur le produit » |
| package.json | Scripts et dépendances (D-03, TypeScript en 6.x) | package.json · « "typescript": "^6.0.3" » |
| src/lib/catalog/catalog.ts | Échelles de progression et exercices haltères (données), dont sept échelles d'accessoires facultatifs (D-29) ; échelles existantes allongées en fin seulement (D-19) | catalog.ts · « existing ladders only grow at the end » |
| src/lib/catalog/howto.ts | Fiches « Comment faire » par barreau, exercice haltères ou exercice d'échauffement (données, D-28) ; complétude gardée par catalog.test.ts | howto.ts · « Looked up at display time, never stored » |
| src/lib/catalog/sessions.ts | Recettes des séances A/B, exercices d'échauffement et de retour au calme (données, D-18) ; cases et échauffements des accessoires (D-29) | sessions.ts · « Session recipes and warm-up / cool-down drills » |
| src/lib/engine/rules.ts | Tous les paramètres chiffrés du moteur | rules.ts · « Every number that shapes a programme lives here » |
| src/lib/engine/types.ts | Types du domaine | types.ts · « Core domain types shared by the catalog » |
| src/lib/engine/screening.ts | Dépistage santé : clear / caution / refer | screening.ts · « Not a medical device » |
| src/lib/engine/catalogQueries.ts | Lectures du catalogue filtrées par matériel (D-06), fiche d'un exercice du programme avec variantes voisines (D-28) | catalogQueries.ts · « Read-only helpers over the catalog, aware » |
| src/lib/engine/placement.ts | Placement sur l'échelle à partir d'un test max ; barreau ramené au faisable quand du matériel est retiré (D-29) | placement.ts · « turns a max test into a starting point » |
| src/lib/engine/generate.ts | Génération du programme (recettes A/B remplies selon la durée), prescriptions, mise à jour des anciens programmes, changement de matériel (D-29) | generate.ts · « Changes the equipment of a programme without » |
| src/lib/engine/layout.ts | Blocs, supersets, circuit (entier ou final, D-25), séries, repos et durée estimée d'une séance ; ordre des séries partagé avec le déroulé | layout.ts · « Session layout and duration model (D-18) » |
| src/lib/engine/warmup.ts | Choix des exercices d'échauffement et de retour au calme selon la séance et le matériel (D-29) | warmup.ts · « Warm-up and cool-down for a session (D-18) » |
| src/lib/engine/progress.ts | Double progression après une séance | progress.ts · « what happens to an exercise after a session » |
| src/lib/engine/retest.ts | Re-test périodique (toutes les 6 semaines) | retest.ts · « recalibrates the tested ladders against fresh max tests » |
| src/lib/engine/stats.ts | Statistiques pures : semaine, mois, semaines tenues, état de chaque exercice | stats.ts · « Training statistics for the dashboard and the exercise list » |
| src/lib/engine/index.ts | API publique du moteur, seul point d'import pour l'interface | index.ts · « UI code imports from here only » |
| src/lib/engine/*.test.ts, catalog.test.ts | Tests du moteur, dont une simulation sur 4 semaines | simulation.test.ts · « four weeks of simulated training » |
| src/lib/session/flow.ts | Ordre des séries (enchaînées ou circuit), repos calculé sur l'horodatage | flow.ts · « the order in which sets are performed » |
| src/lib/session/finish.ts | Clôture de séance : passe les résultats au moteur, crée l'entrée d'historique | finish.ts · « feeds every exercise result to the engine » |
| src/lib/session/types.ts | Types séance en cours et historique | types.ts · « Types for an in-progress or finished training session » |
| src/lib/storage/storage.ts | Seul accès au stockage : schéma v4 (objectif secondaire, D-25), migrations v1 → v4, copie du texte stocké avant migration, export/import JSON, règle du rappel d'export | storage.ts · « v2 → v3 (D-24): settings gain the date » |
| src/lib/theme.ts | Choisit la palette (Auto suit le téléphone) et l'applique à la page ; testé par theme.test.ts | theme.ts · « Auto follows the phone; anything else » |
| src/lib/app.svelte.ts | État réactif de l'app, sauvegardé après chaque changement ; met à jour un ancien programme au lancement, jamais pendant une séance | app.svelte.ts · « Never during a session » |
| src/lib/app.test.ts | Tests du chemin de mise à jour des données déjà stockées sur un téléphone | app.test.ts · « the upgrade path of a phone » |
| src/lib/platform.ts | Date locale, détection iOS/installée, wake lock, bip de fin de repos, remise du fichier d'export (partage, sinon téléchargement) | platform.ts · « Everything here degrades gracefully » |
| src/lib/backup.ts | Export et import vus de l'interface : relie l'état, le format stocké et le navigateur (D-22) | backup.ts · « Export / import flow shared by the settings » |
| src/screens/*.svelte | Écrans : InstallGuide, Bilan, Home (tableau de bord), Exercises, Settings, Session, Summary | InstallGuide.svelte · « Shown BEFORE the bilan (D-08) » |
| src/components/Stepper.svelte | Saisie −/+ grand format | Stepper.svelte · « usable with sweaty fingers » |
| src/components/ImportBackup.svelte | Import d'une sauvegarde avec confirmation, dans Réglages et au premier écran du bilan | ImportBackup.svelte · « replace only on confirmation » |
| src/components/EquipmentPicker.svelte | Cases à cocher du matériel, partagées par le bilan et Réglages (D-29) | EquipmentPicker.svelte · « The optional accessories come under their » |
| src/components/HowToSheet.svelte | Fiche « Comment faire » plein écran, ne met rien en pause (D-28) | HowToSheet.svelte · « It never pauses anything underneath » |
| src/components/TabBar.svelte | Barre d’onglets du bas (D-13), onglet courant en mémoire seulement | TabBar.svelte · « Bottom tab bar (D-13) » |
| src/app.css | Jetons de design : palettes sombre (défaut) et claire, contrastes calculés en commentaire | app.css · « Two palettes (D-14), orange accent from the icons » |
| src/App.svelte, src/main.ts, index.html | Aiguillage des écrans selon l’état stocké, onglets sur les écrans du programme ; meta iOS | App.svelte · « Screen routing, driven by the stored state only » |
| vite.config.ts | Config Vite + Vitest + PWA (manifest, service worker hors ligne, mise à jour D-11) | vite.config.ts · « Offline first (MANDAT): the whole app shell is precached » |
| public/ | Icônes fournies par fluideadmin (192, 512, maskable 512, sources SVG) ; la maskable sert aussi d'icône iPhone | icon.svg · « stop-color="#FF7A18" » |
| .github/workflows/deploy.yml | Build + check + tests + publication GitHub Pages à chaque push sur main ; actions épinglées par SHA (D-17) | deploy.yml · « A red check or test blocks the deploy » |

## Prochaine étape validée
Refonte, ordre D-27 : fluideadmin pousse le lot 2, relit les 24 nouvelles fiches et essaie Réglages › Matériel sur iPhone ; puis lot 3 (composition des séances), qui porte l'écran de séance : échauffement, supersets, blocs. Ensuite records, courbes et re-test (D-23, place fixée par D-30), puis le jeu. Reporté sans date : trop facile / trop dur.
