# CLAUDE.md — fluide.training (local)

Complète le `CLAUDE.md` global (contrat de collaboration, sécurité, interdits), qui reste
non dérogeable. Le cap produit vit dans `MANDAT.md`, les choix tranchés dans `DECISIONS.md`,
l'état réel dans `ETAT.md` et l'historique des sessions dans `PASSATIONS/`.

## Ouverture de session

Lire `ETAT.md` puis la dernière `PASSATIONS/S{nn}.md`. Jamais toute la chaîne des passations.
Une entrée `proposée` de `DECISIONS.md` peut être réécrite jusqu'à sa validation, jamais après ; les
commits de documentation se groupent à la clôture (D-72).

## Domaine

Application de suivi d'entraînement : renforcement musculaire, fitness, callisthénie.
Usage individuel, local, hors ligne. Voir `MANDAT.md`.

Vocabulaire métier (termes français tolérés dans le code) :
- **échelle de progression** (`progression`) : suite ordonnée de variantes d'un mouvement,
  de la plus facile à la plus dure (ex. pompes murales → inclinées → genoux → classiques…).
- **barreau** (`step`) : une variante sur une échelle.
- **double progression** : on monte en répétitions dans une fourchette ; quand le haut de la
  fourchette est atteint sur toutes les séries, on passe au barreau suivant (ou on ajoute de
  la charge pour les haltères).
- **famille de mouvement** : poussée, tirage, jambes, gainage, (figures).
- **bilan** : questionnaire + tests max + dépistage santé.

## Stack (D-01, D-03)

- Vite + TypeScript (strict) + Svelte 5
- Vitest pour les tests
- PWA (service worker + manifest), déployée sur GitHub Pages
- Stockage : `localStorage` derrière un module unique `src/lib/storage/` avec un schéma
  versionné et des migrations (D-02). Aucun autre module n'accède directement au stockage.

Toute dépendance hors de cette liste passe par l'accord de fluideadmin (contrat global).

## Arborescence cible

```
src/
  lib/
    engine/      # pure TS, no DOM: assessment, programme generation, progression
    catalog/     # exercise & progression data (data, not logic)
    storage/     # the only module touching localStorage; schema version + migrations
    session/     # rest timer, in-session state, session finish
    platform.ts  # local date, iOS detection, wake lock, beep (browser APIs, with fallbacks)
    theme.ts     # palette choice applied to the page (D-14)
    backup.ts    # export / import flow seen from the UI (D-22)
    rehearsal.ts # an imported file is tried out in memory before replacing anything (D-69)
    app.svelte.ts # reactive app state, saved after every change
  screens/       # Svelte screens (bilan, programme, séance, suivi, réglages)
  components/    # reusable UI pieces
  assets/        # Archivo font, embedded for offline use (D-61)
public/          # manifest, icons
scripts/         # smoke.mjs: drives the app in headless Chrome, by hand (D-37)
```

Les tests sont colocalisés (`*.test.ts`) à côté du code testé.

## Règles de conception

- **Le moteur est pur** : `src/lib/engine/` ne touche ni au DOM, ni au stockage, ni à
  l'horloge système. La date est passée en paramètre, ce qui rend le moteur testable et
  déterministe.
- **Le catalogue, c'est de la donnée** : ajouter un exercice ou un barreau ne doit pas
  demander de modifier le moteur.
- **Le schéma de données est versionné** : toute modification du format stocké = incrément de
  version + migration + test, y compris une nouvelle valeur dans une liste existante (D-39). Changer le schéma demande l'accord de fluideadmin (contrat global),
  parce que les utilisateurs ont des années d'historique sur leur téléphone.
- **Mode séance** : cibles tactiles ≥ 48 px, texte principal lisible à 1 m, aucune saisie
  clavier obligatoire pendant la séance.
- **iOS d'abord** : toute API navigateur (wake lock, notifications, stockage) se vérifie sur
  Safari iOS. Si elle n'y est pas supportée, un repli est obligatoire.

- **Charte visuelle** : lire `CHARTE.md` avant de toucher à un écran, un style ou une couleur (D-61).

## Tests

Obligatoires (régression silencieuse coûteuse) :
- `engine/` en entier : placement au bilan, génération du programme, règles de progression,
  re-test, dépistage santé.
- `storage/` : migrations de schéma et aller-retour export/import.

Facultatifs : composants purement présentationnels.

## Commandes

```
npm run dev       # local dev server
npm run build     # production build
npm run test      # vitest
npm run check     # svelte-check + tsc
npm run smoke     # full path in headless Chrome, not run by the deploy (D-37)
```

## Déploiement

GitHub Pages, par GitHub Actions. Mettre en place ou modifier la configuration de déploiement
demande l'accord de fluideadmin (contrat global). Jamais de push par Claude.
