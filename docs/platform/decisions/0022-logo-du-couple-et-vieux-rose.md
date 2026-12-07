---
nature: produit
status: acceptée
date: 2026-12-07
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-07
validated-on: 2026-12-07
supersedes: 0021
superseded-by:
premortem:
---

# 0022: Le logo du couple et son vieux rose

## Contexte

Le 2026-12-07, le propriétaire remplace le logo de la [décision plateforme 0021](0021-accent-rose-du-logo.md) (un C au pinceau) par son logo définitif : deux personnages tracés d'un trait blanc, un cœur blanc sur la poitrine de chacun, reliés par un fil, sur un vieux rose (`#C67F7D`). Il demande que l'app prenne ce rose. Maquette `Couleur-rose` de la planche, refaite sans les options écartées (agenda, connexion, écran d'accueil du téléphone, clair et sombre), validée le même jour (« go »).

## Décision

- **L'accent devient un vieux rose**, en clair `#A3555A` et en sombre `#E8A9A6` (`--primary` et `--ring` de `packages/design-system/src/styles/globals.css`). Le reste des décisions 0017 et 0021 ne change pas : fonds, textes, sauge, suppression, étiquettes, pastille `bg-primary/12` de l'onglet actif.
- **Le rose exact du logo ne sert pas de texte** : sous un texte blanc, `#C67F7D` ne donne que 3,1:1. `#A3555A` donne 5,2:1 avec `#FFFDF8` sur un bouton, 4,9:1 sur le fond et 4,4:1 sur `bg-muted` (survol en `bg-card` d'un bouton `outline`, comme avant). En sombre, `#E8A9A6` donne 9,0:1 sur le fond, 8,1:1 sur la surface et 7,1:1 sur `bg-muted`, avec `#1C1714` dessus.
- **Icône** : l'image du propriétaire, carré plein, sur l'écran d'accueil des téléphones (`public/icons/`, `src/app/apple-icon.png`) et dans l'onglet du navigateur (`src/app/icon.png`). L'icône à masque d'Android réduit le dessin pour qu'il tienne dans le cercle sûr.
- **Connexion** : le dessin du couple, sans le fond, au-dessus du formulaire. `public/brand/couple.png` est blanc sur transparent et sert de masque à un bloc `bg-primary` : le dessin prend le vieux rose en clair comme en sombre, sans seconde image.

## Alternatives écartées

- **Le logo entier en carré arrondi sur la connexion** : il répète l'icône ; le dessin seul sur le fond crème est plus léger.
- **Garder le rose framboise de la décision 0021** : il ne parle plus la même couleur que le nouveau logo.
- **Une image par thème pour la connexion** : deux fichiers à tenir pour une seule forme ; le masque suit le thème tout seul.

## Conséquences

- `docs/design/tokens.md` décrit l'accent vieux rose et le dessin de la connexion.
- La couleur d'étiquette `rose` (`#C25B7E`, `#E89AB5` en sombre) reste distincte de l'accent ; une étiquette se lit toujours à sa place (barre, point), jamais à sa seule couleur.
- Sur un téléphone, l'ancienne icône reste jusqu'à ce que l'app soit retirée de l'écran d'accueil puis ajoutée de nouveau.

## Risques

- L'accent vieux rose et la suppression rouge brique (`#A3362B`) sont proches : comme avant, un bouton de suppression se reconnaît à son libellé et à sa confirmation.
