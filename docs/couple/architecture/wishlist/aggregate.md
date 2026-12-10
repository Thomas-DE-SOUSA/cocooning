# Agrégats Wish, WishClaim, WishLabel et GiftIdea

Cette page décrit les quatre agrégats du contexte `wishlist` : leur état, leurs transitions et les invariants qu'ils garantissent. À lire avant de toucher à `wish.aggregate.ts`, `wish-claim.aggregate.ts`, `wish-label.aggregate.ts` ou `gift-idea.aggregate.ts`.

## Rôle et limites

`Wish` porte une envie : son couple, son auteur, ses détails, sa photo (`WishPhoto` : `photoId` et type, les octets restant dans le stockage de fichiers) et son statut. `WishClaim` porte « Je m'en occupe » : celui qui offre (`ownerId`), l'envie et la case « Acheté ». Ils ne se connaissent pas dans l'état : `Wish` reçoit un claim en paramètre, pour une notification seulement. `WishLabel` est la copie de `CalendarLabel`. `GiftIdea` porte une idée de cadeau ([décision 0067](../../decisions/wishlist/0067-modele-des-idees.md)) : celui qui offre (`ownerId`), la fiche d'une envie sans étiquette (`GiftIdeaDetails`, mêmes objets valeur), sa photo, « Je vais l'offrir » (`planned`) et « Acheté » (`purchased`). Elle ne connaît ni envie ni claim, et n'enregistre aucun événement : rien ne réagit à une idée, et une notification la trahirait (écart [wishlist 001](../../gaps/wishlist.md)).

## Comment c'est construit

| Élément | Rôle | Chemin |
|---|---|---|
| `Wish.create(input, now)` | L'auteur devient propriétaire, statut `AVAILABLE` ; `WishCreatedEvent` (R1) | `domain/models/wish.aggregate.ts` |
| `Wish.edit(userId, details, now)` | Auteur seul ; remplace les détails ; `WishEditedEvent` (R5) | idem |
| `Wish.replacePhoto(userId, contentType, now)` | Auteur seul ; nouvelle photo sous un `photoId` neuf, rend la clé du fichier à ranger ; `WishEditedEvent` (R2, R5) | idem |
| `Wish.removePhoto(userId, now)` | Auteur seul ; `WISH_PHOTO_NOT_FOUND` sans photo ; rend la clé du fichier à supprimer ; `WishEditedEvent` (R2, R5) | idem |
| `Wish.setAside(userId, claim, now)`, `Wish.restore(userId, claim, now)` | Auteur seul, du bon statut ; `WishSetAsideEvent`, `WishRestoredEvent` avec `claimedByPartner` (R9 à R11) | idem |
| `Wish.delete(userId, claim, now)` | Auteur seul ; suppression douce ; `WishWithdrawnEvent`, `claimedByPartner` seulement si pris et pas acheté (R12) | idem |
| `WishClaim.create({ ownerId, wish }, now)` | Refuse sa propre envie et une envie mise de côté ; `WishClaimCreatedEvent` (R7, R9) | `domain/models/wish-claim.aggregate.ts` |
| `WishClaim.markPurchased(purchased, now)`, `WishClaim.withdraw(now)` | « Acheté » ; « Je ne m'en occupe plus », suppression douce (R7, R8) | idem |
| `WishLabel.create`, `edit`, `delete` | Comme `CalendarLabel` (R6) | `domain/models/wish-label.aggregate.ts` |
| `GiftIdea.create(input, now)` | Celui qui offre devient propriétaire, ni prévue ni achetée, sans événement (R13, R14) | `domain/models/gift-idea.aggregate.ts` |
| `GiftIdea.edit(details, now)`, `replacePhoto(contentType, now)`, `removePhoto(now)` | Remplace la fiche ; nouvelle photo sous un `photoId` neuf (clé `<coupleId>/gift-idea-photos/<photoId>` rendue) ; `GIFT_IDEA_PHOTO_NOT_FOUND` sans photo (R14) | idem |
| `GiftIdea.plan(now)`, `unplan(now)`, `markPurchased(purchased, now)` | « Je vais l'offrir » ; « Je ne vais plus l'offrir », qui remet `purchased` à faux ; « Acheté » sur une idée prévue (R15) | idem |
| `GiftIdea.delete(now)` | Suppression douce (R16) | idem |

## Invariants

| Id | Invariant | Où |
|---|---|---|
| INV-001 | Une envie a un titre de 1 à `WISH_TITLE_MAX_LENGTH` signes ; prix, taille, pointure, couleur, lien et note respectent leurs bornes (R2) | `createWishDetails` |
| INV-002 | Seul l'auteur modifie, met de côté, remet, supprime son envie ou change sa photo, `WISH_RESERVED_TO_OWNER` (R5) | `WishAccessValidator.ensureAuthor` |
| INV-003 | On ne met de côté qu'une envie disponible et ne remet qu'une envie mise de côté, `WISH_STATUS_INVALID` (R9, R11) | `WishAccessValidator.ensureStatus` |
| INV-004 | On ne prend ni sa propre envie ni une envie mise de côté (R7, R9) | `WishAccessValidator.ensureClaimable` |
| INV-005 | Un seul claim vivant par envie | index unique partiel, `WISH_CLAIM_ALREADY_TAKEN` |
| INV-006 | Un événement ne porte du contenu d'une envie que son titre, pour la notification (décision 0081) ; un claim ne sort que comme `claimedByPartner` | événements de `domain/events/` |
| INV-007 | La photo d'une envie est un JPEG, PNG, WebP ou HEIC reconnu à ses octets, d'au plus `INSTANT_PHOTO_MAX_BYTES` (R2) | `WishPhotoContent.create` |
| INV-008 | Une idée n'est lue et changée que par son auteur : chaque lecture filtre sur `coupleId` et `ownerId`, l'autre reçoit `GIFT_IDEA_NOT_FOUND` comme pour une idée inconnue (R13, R16) | `GiftIdeaRepository`, `GiftIdeaPreconditionService.loadOwnGiftIdea` |
| INV-009 | Une idée a la fiche d'une envie, mêmes bornes et mêmes codes de refus, sans étiquette (R14) | `createGiftIdeaDetails` |
| INV-010 | On ne prévoit qu'une idée qui ne l'est pas ; on ne retire et ne coche « Acheté » que sur une idée prévue, `GIFT_IDEA_STATUS_INVALID` ; une idée qui n'est plus prévue n'est plus achetée (R15) | `GiftIdeaStatusValidator.ensurePlanned`, `GiftIdea.unplan` |
| INV-011 | Une idée n'enregistre aucun événement et n'écrit rien dans `wishlist_event` (décision 0067) | `GiftIdea`, `GiftIdeaPrismaRepository` |
