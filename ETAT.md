# ETAT — fluide.training
> **Dernière mise à jour** : 2026-12-13 (complément de S04) · **Sondé par audit** : aucun · **Sessions depuis dernier audit** : 4/5

## Phase en cours
Construction v1. Moteur et catalogue testés (S01). Stockage, déroulé de séance et écrans (bilan, accueil, séance, résumé) faits en S02. S03 : PWA hors ligne et workflow de déploiement écrits ; parcours complet vérifié dans Chrome headless (hors ligne compris), toujours **sans test sur un vrai téléphone** ni déploiement effectif (dépôt GitHub pas encore créé). S04 : app renommée fluide.training (FTrainer sous l’icône), barre d’onglets Accueil · Exercices · Réglages, tableau de bord et liste d’exercices avec badge d’état, sur un moteur de statistiques pur et testé. Le 13/12 : audit de publication, historique pseudonymisé et garde-fou local (D-17), puis premier déploiement réussi sur https://fluidecmpny.github.io/fluide-training/ ; une séance de 45 min annoncée dure ~15 min en usage réel (mesure de fluideadmin).

## Carte des fichiers
| Fichier | Rôle (une ligne) | Pièce |
|---|---|---|
| MANDAT.md | Cap produit : vision, périmètre v1, garde-fous | MANDAT.md · « Un carnet de coach dans la poche » |
| CLAUDE.md | Consignes locales : stack, arborescence, règles, tests | CLAUDE.md · « Le moteur est pur » |
| DECISIONS.md | Registre des décisions structurantes | DECISIONS.md · « Registre append-only des décisions structurantes » |
| PASSATIONS/ | Passations datées, une par session | PASSATIONS/S01.md · « PASSATION — S01 → S02 » |
| package.json | Scripts et dépendances (D-03, TypeScript en 6.x) | package.json · « "typescript": "^6.0.3" » |
| src/lib/catalog/catalog.ts | Échelles de progression et exercices haltères (données) | catalog.ts · « Exercise catalog: DATA, not logic » |
| src/lib/engine/rules.ts | Tous les paramètres chiffrés du moteur | rules.ts · « Every number that shapes a programme lives here » |
| src/lib/engine/types.ts | Types du domaine | types.ts · « Core domain types shared by the catalog » |
| src/lib/engine/screening.ts | Dépistage santé : clear / caution / refer | screening.ts · « Not a medical device » |
| src/lib/engine/placement.ts | Placement sur l'échelle à partir d'un test max | placement.ts · « turns a max test into a starting point » |
| src/lib/engine/generate.ts | Génération du programme et des prescriptions de séance | generate.ts · « Programme generation: from a bilan to a programme » |
| src/lib/engine/progress.ts | Double progression après une séance | progress.ts · « what happens to an exercise after a session » |
| src/lib/engine/retest.ts | Re-test périodique (toutes les 6 semaines) | retest.ts · « recalibrates the tested ladders against fresh max tests » |
| src/lib/engine/stats.ts | Statistiques pures : semaine, mois, semaines tenues, état de chaque exercice | stats.ts · « Training statistics for the dashboard and the exercise list » |
| src/lib/engine/index.ts | API publique du moteur, seul point d'import pour l'interface | index.ts · « UI code imports from here only » |
| src/lib/engine/*.test.ts, catalog.test.ts | Tests du moteur, dont une simulation sur 4 semaines | simulation.test.ts · « four weeks of simulated training » |
| src/lib/session/flow.ts | Ordre des séries (enchaînées ou circuit), repos calculé sur l'horodatage | flow.ts · « the order in which sets are performed » |
| src/lib/session/finish.ts | Clôture de séance : passe les résultats au moteur, crée l'entrée d'historique | finish.ts · « feeds every exercise result to the engine » |
| src/lib/session/types.ts | Types séance en cours et historique | types.ts · « Types for an in-progress or finished training session » |
| src/lib/storage/storage.ts | Seul accès au stockage : schéma v1, migrations, export/import JSON | storage.ts · « The ONLY module touching persistent storage » |
| src/lib/app.svelte.ts | État réactif de l'app, sauvegardé après chaque changement | app.svelte.ts · « saved after every change » |
| src/lib/platform.ts | Date locale, détection iOS/installée, wake lock, bip de fin de repos | platform.ts · « Everything here degrades gracefully » |
| src/screens/*.svelte | Écrans : InstallGuide, Bilan, Home (tableau de bord), Exercises, Settings, Session, Summary | InstallGuide.svelte · « Shown BEFORE the bilan (D-08) » |
| src/components/Stepper.svelte | Saisie −/+ grand format | Stepper.svelte · « usable with sweaty fingers » |
| src/components/TabBar.svelte | Barre d’onglets du bas (D-13), onglet courant en mémoire seulement | TabBar.svelte · « Bottom tab bar (D-13) » |
| src/app.css | Jetons de design et styles de base (sombre) | app.css · « Dark by default (MANDAT) » |
| src/App.svelte, src/main.ts, index.html | Aiguillage des écrans selon l’état stocké, onglets sur les écrans du programme ; meta iOS | App.svelte · « Screen routing, driven by the stored state only » |
| vite.config.ts | Config Vite + Vitest + PWA (manifest, service worker hors ligne, mise à jour D-11) | vite.config.ts · « Offline first (MANDAT): the whole app shell is precached » |
| public/ | Icônes fournies par fluideadmin (192, 512, maskable 512, sources SVG) ; la maskable sert aussi d'icône iPhone | icon.svg · « stop-color="#FF7A18" » |
| .github/workflows/deploy.yml | Build + check + tests + publication GitHub Pages à chaque push sur main ; actions épinglées par SHA (D-17) | deploy.yml · « A red check or test blocks the deploy » |

## Prochaine étape validée
S05 : revue « coach sportif » des séances générées (logique d’effort, enchaînements, durée réelle vs annoncée) et de l’interface, à partir d’une source de référence lue dans le texte ; cadrage avant code. Détail : PASSATIONS/S04.md, bloc 0. Reporté sans date : trop facile / trop dur, export/import, re-test UI, thème D-14, accent D-15. S06 : audit (compteur 5/5).
