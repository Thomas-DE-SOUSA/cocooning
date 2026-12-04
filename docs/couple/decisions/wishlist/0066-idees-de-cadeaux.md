---
nature: produit
status: acceptée
date: 2026-12-04
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-04
validated-on: 2026-12-04
supersedes:
superseded-by:
premortem:
---

# 0066: Mes idées de cadeaux pour l'autre, secrètes, à côté des envies

## Contexte

L'onglet Wishlist montre « Mes envies », « Ses envies » et « À offrir » ([décisions 0060](0060-envies-du-couple.md) et [0063](../frontend/0063-onglet-wishlist.md)). Le propriétaire, le 2026-12-04 : « ça peut être une bonne idée d'avoir mes envies, ses envies, à offrir, mais aussi une caté que pour moi avec des idées que j'ai pour elle/lui avec le même principe ». Une idée vient de celui qui offre, pas d'une envie que l'autre a écrite. Maquette `Wishlist-idees` de la planche ; place A (une quatrième vue) choisie, puis maquette acceptée (« oui »).

## Décision

- **Une quatrième vue, « Mes idées »**, entre « Ses envies » et « À offrir ». Chacun y garde ses idées de cadeaux pour l'autre, en fiches comme les envies.
- **Une idée est secrète** : l'autre ne la voit jamais, ni dans une liste, ni par une notification (R13).
- **La même fiche que l'envie, sans étiquette** : photo, titre obligatoire, prix, taille, pointure, couleur, lien avec « Remplir », note, et un niveau en cœurs dit « Elle me plaît… : Coup de cœur, Beaucoup, Un peu » (R14).
- **« Je vais l'offrir »** fait passer une idée dans « À offrir », sous « Mes idées », après « Dans sa liste » ; elle compte dans le reste à acheter et le total, avec la même case « Acheté ». « Je ne vais plus l'offrir » la rend à l'état d'idée (R15).
- **Seul son auteur la modifie, la supprime ou change son état** ; une idée n'est jamais reliée toute seule à une envie de l'autre (R16).

## Alternatives écartées

- **Les idées dans « À offrir » (place B)** : les idées se mêleraient à ce qui est décidé.
- **Une étiquette sur l'idée** : un champ de plus dans un formulaire qui sert peu de fois ; elle pourra venir si le couple la demande.
- **Relier une idée à l'envie que l'autre écrit ensuite** : compliqué, et le lien pourrait trahir le secret.

## Conséquences

- Règles R13 à R16 des [règles des envies](../../business-rules/wishlist/rules.md), terme « Idée de cadeau » au glossaire.
- Le modèle technique fait l'objet de la [décision 0067](0067-modele-des-idees.md).
