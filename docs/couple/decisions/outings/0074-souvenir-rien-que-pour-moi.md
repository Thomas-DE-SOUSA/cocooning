---
nature: produit
status: acceptée
date: 2026-12-08
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-08
validated-on: 2026-12-08
supersedes:
superseded-by:
premortem:
---

# 0074: Un date privé fait reste à moi, sauf si je le partage

## Contexte

Depuis la [décision 0068](0068-dates-du-couple.md) (R13), « On l'a fait » sur un de mes dates le rend commun. Le 2026-12-08, le propriétaire marque fait un date privé préparé pour une surprise, puis touche « On y retourne » : le date revient dans « Nos dates » et non dans « Mes dates », visible par l'autre. Il demande d'avoir le choix (« C'est cool si j'ai le choix »). Maquette `Dates-fait-prive` de la planche, validée le même jour (« go ça me va »). https://claude.ai/artifact/TqnctvMSZ4tRSVhGwyZFbP#artboard-Dates-fait-prive

## Décision

- **Un choix dans la feuille « On l'a fait » d'un de mes dates** : « Ce souvenir est » « Rien que pour moi » ou « Pour nous deux », « Rien que pour moi » par défaut, avec une phrase qui dit ce que voit l'autre. Sur un date commun, la feuille ne change pas.
- **« Rien que pour moi »** : le date fait reste privé. Il entre dans mes « Souvenirs », que l'autre ne voit pas, avec un badge « Rien qu'à moi » ; « On y retourne » le remet dans « Mes dates ». **« Pour nous deux »** : il devient commun, comme avant.
- **Le compteur de « Souvenirs »** dit à part les souvenirs privés : « 3 souvenirs ensemble · 1 rien qu'à moi ».
- **Le bouton** de la feuille devient « Ranger dans les souvenirs ».
- **Côté serveur** : `MarkOutingDoneRequest` reçoit `visibility` (`SHARED` ou `PRIVATE`) ; `Outing.markDone` garde la visibilité demandée ; un date commun ne peut pas devenir privé en étant fait (refus 422). Un date privé fait se partage ensuite comme un date privé à faire.
- R13 est réécrite en ce sens ; R12 et R14 sont précisées.

## Alternatives écartées

- **Garder R13 et demander une confirmation** avant de rendre commun : le propriétaire veut pouvoir garder le souvenir pour lui.
- **« On y retourne » qui rend privé un date devenu commun** : l'autre l'a déjà vu, le retirer de sa vue surprendrait.
- **« Pour nous deux » par défaut** : un oubli dévoilerait une surprise ; le choix sûr est le défaut.

## Conséquences

- Lots : serveur (contrat, agrégat, use case, E2E), client (formulaire, use case, compteur), écran (choix, badge, compteur), release.

## Risques

- Un partenaire qui garde pour lui un souvenir fait à deux en prive l'autre : la phrase sous le choix le dit, le badge le rappelle.
