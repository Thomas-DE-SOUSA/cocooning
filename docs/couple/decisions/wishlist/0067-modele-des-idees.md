---
nature: technique
status: acceptée
date: 2026-12-04
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-04
validated-on: 2026-12-04
supersedes:
superseded-by:
premortem:
---

# 0067: Les idées de cadeaux, un agrégat `GiftIdea` du contexte `wishlist`

## Contexte

La [décision 0066](0066-idees-de-cadeaux.md) ajoute des idées de cadeaux secrètes (R13 à R16). Une idée a la fiche d'une envie, mais son auteur est celui qui offre, personne d'autre ne la lit, et elle a son propre état « je vais l'offrir », puis « acheté ». Le contexte `wishlist` ([décision 0061](0061-modele-des-envies.md)) a déjà les valeurs de la fiche, les photos et « Remplir ».

## Décision

- **Un quatrième agrégat `GiftIdea`** dans `wishlist` : `ownerId` (celui qui offre), titre, prix en centimes, taille, pointure, couleur, lien, note, niveau `WishDesireLevelEnum`, photo, `planned` (« Je vais l'offrir ») et `purchased`. Il reprend les objets valeur de `Wish` (`WishTitle`, `WishPrice`, `WishLink`, `WishNote`, détails) : mêmes bornes, mêmes codes de refus de validation.
- **Le secret tient à la requête** : toute lecture et toute écriture de `GiftIdea` est filtrée par `coupleId` et `ownerId` de celui qui demande ; l'idée de l'autre répond `404` `GIFT_IDEA_NOT_FOUND`, comme une idée qui n'existe pas (`core.md` règle 27). Les E2E jouent chaque route depuis l'autre partenaire.
- **Les états** : `GiftIdea.plan()` et `unplan()` (`GIFT_IDEA_STATUS_INVALID` si l'idée est déjà dans cet état ; `unplan()` remet `purchased` à faux), `markPurchased(purchased)` seulement sur une idée prévue (`GIFT_IDEA_STATUS_INVALID` sinon).
- **Pas d'événement ni de notification** : rien ne réagit à une idée, et la notifier la trahirait. L'écart `wishlist` est noté comme l'écart authentication 001.
- **Une table `wishlist_gift_idea`**, index `(couple_id, owner_id)` en tête, suppression douce, verrou optimiste (`GIFT_IDEA_VERSION_CONFLICT`).
- **Les routes** : `GET` et `POST /gift-ideas` ; `GET`, `PATCH` et `DELETE /gift-ideas/:giftIdeaId` ; `POST` et `DELETE /gift-ideas/:giftIdeaId/plan` ; `PATCH /gift-ideas/:giftIdeaId/purchase` ; `PUT`, `GET` et `DELETE /gift-ideas/:giftIdeaId/photo`, `PUT /gift-ideas/:giftIdeaId/photo/from-link`. « Remplir » reste `POST /wish-link-previews`.
- **Les photos** passent par `FileStorage` sous `<coupleId>/gift-idea-photos/<photoId>`, mêmes formats, même plafond et même téléchargement gardé (`PublicAddressGuard`) que les envies.
- **Côté PWA** : la vue `?view=IDEAS`, la page `/wishlist/ideas/:giftIdeaId`, la photo par un route handler comme celle d'une envie. « À offrir » lit en parallèle les claims et les idées de celui qui regarde ; « À offrir · N » compte aussi les idées prévues et pas achetées.

## Alternatives écartées

- **Une envie privée** (`Wish` avec une visibilité) : chaque lecture des envies de l'autre devrait exclure les privées ; un filtre oublié montrerait l'idée à celui qui la reçoit.
- **Un `WishClaim` sans envie** : le claim deviendrait une fiche à moitié, avec des champs vides quand il pointe une envie.

## Conséquences

- Lots, une PR chacun : serveur (domaine, application, API, migration, E2E), client, écran, release.
- Pas de nouvelle variable d'environnement.

## Risques

- Les fiches de `Wish` et de `GiftIdea` vivent en double dans le schéma et les vues : une borne changée sur l'une doit l'être sur l'autre ; les objets valeur communs le garantissent côté domaine.
