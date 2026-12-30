# CHARTE — fluide.training

Règles visuelles de l'app (D-61). Les valeurs vivent dans `src/app.css` ; ici, le pourquoi et ce
qui ne se devine pas en lisant le code. À lire avant de toucher à un écran.

## L'idée
Le personnage de l'icône, suspendu devant un soleil couchant. Le soleil est la seule image de
l'app : grand sur l'Accueil, il se couche pendant le repos. La silhouette fait partie de
l'identité ; elle n'annonce plus d'avatar (D-68).

## Couleur
- Fonds brun-noir en sombre, gris chaud en clair. Jamais de gris bleuté.
- **L'orange veut dire deux choses** : « touche ici » (l'action principale) et « c'est fait »
  (jours, séries, variantes atteintes). Rien d'autre.
- Le dégradé orange-rouge est réservé au soleil. Pas de bouton ni de carte en dégradé.
- Un seul panneau coloré (`.hero`) par écran, pour ce qui compte le plus.
- Contrastes : 4,5 pour le texte, 3 pour les formes. `theme.test.ts` les calcule ; une couleur
  nouvelle s'ajoute à ses listes.

## Lettres
- Une seule police, Archivo, embarquée pour le hors-ligne.
- Coupe large (`.wide`) pour les titres d'écran, les noms d'exercice et les grands chiffres.
- Pas de petites capitales espacées. Jamais sous 12 px, et 12 px pour la barre d'onglets seulement.
- Chiffres alignés (`tabular-nums`) partout où ils changent ou s'empilent.

## Formes
- Pas de bordure pour délimiter : une surface, ou de l'espace. Un filet seulement entre les lignes
  d'une même liste.
- Boutons en pilule, un seul bouton orange par écran.
- Une liste de réglages ou d'exercices = des lignes (`.rows`, `.line`), pas une pile de cartes ni de boutons.
- L'escalier (barres qui montent) représente une échelle de progression, et rien d'autre.
- Médaille (D-71) = un disque de 56 px, orange plein une fois gagnée, simple contour avant. Jamais de dégradé.

## Écran
- Une action principale, visible sans défiler sur l'Accueil et en séance.
- Tout ajout dit ce qu'il retire (D-34). Replier avant d'empiler.
- Cibles de 48 px au moins ; en séance, le chiffre utile se lit à un mètre.
- Rien ne bouge seul, sauf ce qui suit le temps (le soleil du repos, les barres).

## Mots
Phrases courtes, tutoiement, une seule information par ligne.
