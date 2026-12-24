# MANDAT — fluide.training

> Mandat d'origine du projet. Il dit **ce qui devrait être** : le cap. L'état réel vit dans
> `ETAT.md`, les choix tranchés dans `DECISIONS.md`. Toute dérive significative par rapport à
> ce mandat se signale, elle ne s'absorbe pas en silence.

## Vision

Un carnet de coach dans la poche, pour le renforcement musculaire, le fitness et la
callisthénie. On fait un bilan court, l'app construit un programme adapté, puis elle reste
ouverte pendant la séance et suit la progression sur des mois et des années.

## Pour qui

Des pratiquants débutants à intermédiaires qui s'entraînent seuls, à la maison, en extérieur
ou en salle, chacun sur son propre téléphone. **Une grosse partie est sur iPhone.** Il n'y a ni
compte ni lien entre utilisateurs (D-02).

## Objectifs produit

1. **Diagnostiquer** : un questionnaire léger (objectif, fréquence disponible, matériel à la
   maison, antécédents et douleurs) puis quelques tests max (pompes, tractions ou leur
   alternative, squats, gainage…). Le diagnostic place l'utilisateur sur un barreau de chaque
   échelle de progression.
2. **Programmer** : générer un programme adapté à l'objectif, au niveau, au matériel et à la
   fréquence. Objectifs proposés (D-05) : force, prise de muscle, endurance, callisthénie
   (figures), affinage silhouette.
3. **Accompagner la séance** : l'app est ouverte pendant l'entraînement. Le prochain exercice
   s'affiche en grand, on saisit les répétitions en un geste, un minuteur de repos se lance
   automatiquement et l'écran reste allumé.
4. **Faire progresser** : la double progression fait monter d'un barreau quand le haut de la
   fourchette de répétitions est atteint sur toutes les séries. Un re-test périodique recale
   le programme.
5. **Motiver l'assiduité** : calendrier de régularité, semaines tenues d'affilée, records
   personnels et courbes de progression. Un avatar progresse avec le pratiquant (campagne
   solo, D-26) : il ne gagne que ce que le pratiquant gagne réellement — barreaux montés,
   régularité, re-tests (les boss) — jamais le volume brut. Rigueur d'abord : le jeu reflète
   la progression, il ne la remplace pas.

## Principes d'ergonomie

- **Propre et épuré** : une action principale par écran, une typographie lisible à un mètre
  de distance, un thème sombre par défaut.
- **Utilisable d'une main, téléphone posé au sol** : grosses cibles tactiles et très peu de
  saisie au clavier pendant la séance.
- **Hors ligne d'abord** : tout fonctionne sans réseau.
- Interface **en français** uniquement (D-07).

## Périmètre v1

- Bilan (questionnaire, tests max et dépistage santé)
- Génération du programme
- Mode séance (exercice courant, saisie, minuteur de repos, maintien de l'écran allumé)
- Progression automatique et re-test périodique
- Suivi (historique, régularité, records, courbes)
- Export et import JSON des données, avec rappel régulier d'exporter
- Installation sur l'écran d'accueil (PWA) avec un guide spécifique pour iPhone (D-08)
- Déploiement sur GitHub Pages, dépôt public sous licence MIT

## Refonte (D-27)

Quatre lots, dans cet ordre, sur les retours d'un testeur :

1. Fiches « Comment faire » plus complètes pour chaque exercice (D-28)
2. Matériel modifiable à tout moment et catalogue étendu (D-06, D-23)
3. Composition des séances : séance proposée, modifiable pour le jour ou pour de bon (D-41) ; écran de séance
4. Jeu : avatar et campagne solo (D-26), règles écrites avant le code

## Hors périmètre v1

- Comptes, synchronisation entre appareils, fonctions sociales, classements (rouvrable par
  une D-nn neuve qui remplacerait D-01 / D-02, D-26)
- Nutrition, comptage de calories
- Génération par IA
- Application native publiée sur les stores
- Traductions

## Garde-fous

- **Santé** : questions de dépistage au bilan (douleurs, blessures, avis médical). Un
  avertissement clair dit que l'app n'est pas un dispositif médical. Une réponse à risque
  oriente vers un professionnel au lieu de générer un programme intensif.
- **Honnêteté de l'objectif « affinage silhouette »** : le programme favorise la densité
  (circuits, repos courts). L'app dit explicitement que l'alimentation pèse davantage que
  l'entraînement sur cet objectif. Pas de promesse de perte de poids.
- **Catalogue d'exercices** : les échelles de progression sont la vraie valeur de l'app.
  Elles vivent en données (pas dans le code) pour qu'un œil compétent puisse les relire.

## Critères de succès v1

- Un nouvel utilisateur va du premier lancement à sa première séance en moins de 10 minutes.
- Une séance complète se déroule sans jamais sortir de l'app et sans réseau, sur iPhone
  installé comme sur Android.
- Après 4 semaines d'utilisation simulée, le programme a progressé de façon cohérente, ce que
  vérifient les tests du moteur.
