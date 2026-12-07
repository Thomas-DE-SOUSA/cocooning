---
nature: produit
status: remplacée
date: 2026-12-07
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-07
validated-on: 2026-12-07
supersedes:
superseded-by: 0022
premortem:
---

# 0021: L'accent de l'app prend le rose du logo

## Contexte

Le propriétaire a choisi le logo de Cocooning le 2026-12-07 : un C blanc tracé au pinceau, dont le trait finit en cœur, sur un fond rose (`#CA5C82`). L'accent de l'app était la terre cuite de la [décision plateforme 0017](0017-direction-artistique-lin-et-terre-cuite.md). Il demande que l'app prenne la couleur du logo, « pour la cohérence ». Maquette `Couleur-rose` de la planche (agenda avant et après, connexion, clair et sombre), acceptée : « j'aime énormément la couleur rose ».

## Décision

- **L'accent devient rose**, en clair `#B04A6C` et en sombre `#E89AB5` (`--primary` et `--ring` de `packages/design-system/src/styles/globals.css`). Le reste de la décision 0017 ne change pas : fonds, textes, sauge, suppression, étiquettes.
- **Le rose exact du logo ne sert pas de texte** : sous un texte blanc, `#CA5C82` ne donne que 3,9:1. `#B04A6C` donne 5,1:1 avec `#FFFDF8` sur un bouton, 4,8:1 sur le fond et 4,4:1 sur `bg-muted` (d'où le survol en `bg-card` d'un bouton `outline`, comme avant). En sombre, `#E89AB5` donne 8,2:1 sur le fond et 7,4:1 sur la surface, avec `#1C1714` dessus.
- **L'onglet actif de la barre** a une pastille `bg-primary/12`, rosée, au lieu de la sauge.
- **Icône** : le logo lui-même, carré plein, sur l'écran d'accueil des téléphones (`public/icons/`, `src/app/apple-icon.png`) et dans l'onglet du navigateur (`src/app/icon.png`). L'icône à masque d'Android garde le C dans le cercle sûr.
- **Connexion** : le C du logo dans un cœur rose au-dessus du formulaire (`public/brand/heart-logo.png`), le C entier, jamais coupé par le cœur.

## Alternatives écartées

- **Le rose exact du logo comme accent** : trop clair pour un texte blanc sur un bouton.
- **Une icône en forme de cœur** : iOS et Android découpent toute icône dans leur propre forme ; un fond transparent devient noir sur iPhone.
- **Garder la terre cuite** : l'app et son icône ne parleraient pas la même couleur.

## Conséquences

- `docs/design/tokens.md` décrit l'accent rose.
- La couleur d'étiquette `rose` (`#C25B7E`) est proche de l'accent : une étiquette se lit à sa place (barre, point), jamais à sa seule couleur.

## Risques

- L'accent rose et la suppression rouge brique sont deux tons proches en valeur : comme avant, un bouton de suppression se reconnaît à son libellé et à sa confirmation.
