---
nature: produit
status: acceptée
date: 2026-12-27
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-27 (« go »)
validated-on: 2026-12-27
supersedes:
superseded-by:
premortem:
---

# 0085: Un appui long sur un produit des courses propose de le modifier ou de le supprimer

## Contexte

Dans les listes de courses « Chez nous » et « Chez moi », renommer un produit, le changer de rayon ou le supprimer ([R7](../../business-rules/groceries/rules.md)) ne se fait que dans « Rayons », ouvert par « ⋯ » ([décision 0079](0079-ecran-des-courses.md)) : il faut quitter la liste et déplier le bon rayon. Le propriétaire, le 2026-12-27 : « si je reste appuyer sur un aliment ca me propose de le modifier ou supprimer », en plus du chemin par « ⋯ ». Claude a décrit le geste et la feuille sans maquette, car ils reprennent ceux des envies ([décision 0062](0062-ecran-des-envies.md)) ; le propriétaire a répondu « go ».

## Décision

- **Un appui long d'une demi-seconde** sur un produit de la liste ouvre une feuille à son nom. C'est le geste des envies et des tâches de l'agenda : `useLongPress` du dossier commun, un doigt qui bouge de plus de 10 px fait défiler à la place, le menu du téléphone ne s'ouvre pas.
- **La feuille offre deux choix.** « Modifier » la remplace par la feuille d'un produit de « Rayons » (nom et rayon). « Supprimer le produit » demande une seconde fois, en disant qu'il disparaît de « Chez nous » et des deux « Chez moi », puis « Supprimer des trois listes » ou « Garder ».
- **Un toucher court ne change pas** : il marque « il manque » ou « on l'a » ([R2](../../business-rules/groceries/rules.md)). L'appui long ne coche rien.
- **« ⋯ » puis « Rayons » reste** le chemin visible, au clavier et au lecteur d'écran.
- **Après une commande**, la feuille se ferme et la liste est relue, comme dans « Rayons ». Rien ne change côté serveur.

## Alternatives écartées

- **L'appui long ouvre directement la feuille d'un produit** (nom, rayon, suppression en bas) : un geste de moins, mais le propriétaire a demandé qu'on lui propose de modifier ou de supprimer.
- **Glisser une ligne pour la supprimer**, comme les événements de l'agenda ([décision 0049](0049-suppression-par-glissement.md)) : un produit se supprime des trois listes, rarement ; un glissement en ferait un geste trop facile, et il ne donnerait pas « Modifier ».
- **Un bouton « ⋯ » sur chaque ligne** : il chargerait chaque ligne et serait facile à toucher par erreur en cochant.

## Conséquences

- Le module web `groceries` et son `CLAUDE.md` changent ; la ligne « Dans le code » de R7 cite l'écran de la liste.
- La feuille d'un produit sert aux deux écrans : sa suppression est un hook commun (`useGroceryProductDeletion`).

## Risques

- Un appui long en faisant défiler la liste : le défilement de plus de 10 px annule le geste, comme sur les envies.
- Deux feuilles se suivent (« Modifier » ferme la première et ouvre la seconde) : à essayer avec le clavier iOS.
