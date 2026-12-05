# ETAT — Prototype
> **Dernière mise à jour** : 2026-12-05 (S01) · **Sondé par audit** : aucun · **Sessions depuis dernier audit** : 1/5

## Phase en cours
Construction v1. Le moteur de calcul et le catalogue sont faits et testés (depuis S01). Il n'y a pas encore d'interface.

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
| src/lib/engine/index.ts | API publique du moteur, seul point d'import pour l'interface | index.ts · « UI code imports from here only » |
| src/lib/engine/*.test.ts, catalog.test.ts | 77 tests Vitest, dont une simulation sur 4 semaines | simulation.test.ts · « four weeks of simulated training » |
| src/App.svelte, src/main.ts, index.html | Coquille d'app vide (les écrans arrivent en S02) | App.svelte · « Placeholder shell: screens arrive in S02 » |
| vite.config.ts | Config Vite + Vitest (PWA branchée en S03) | vite.config.ts · « PWA plugin (vite-plugin-pwa) is wired in S03 » |

## Prochaine étape validée
S02 : écrans du bilan, du programme et du mode séance, selon le découpage du plan validé le 05/12 (D-01 à D-08 validées fluideadmin). Objet à confirmer à l'ouverture.
