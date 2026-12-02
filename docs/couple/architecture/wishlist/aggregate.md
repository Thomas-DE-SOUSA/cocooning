# Agrégats Wish, WishClaim et WishLabel

Cette page décrit les trois agrégats du contexte `wishlist` : leur état, leurs transitions et les invariants qu'ils garantissent. À lire avant de toucher à `wish.aggregate.ts`, `wish-claim.aggregate.ts` ou `wish-label.aggregate.ts`.

## Rôle et limites

`Wish` porte une envie : son couple, son auteur, ses détails, sa photo (`WishPhoto` : `photoId` et type, les octets restant dans le stockage de fichiers) et son statut. `WishClaim` porte « Je m'en occupe » : celui qui offre (`ownerId`), l'envie et la case « Acheté ». Ils ne se connaissent pas dans l'état : `Wish` reçoit un claim en paramètre, pour une notification seulement. `WishLabel` est la copie de `CalendarLabel`.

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

## Invariants

| Id | Invariant | Où |
|---|---|---|
| INV-001 | Une envie a un titre de 1 à `WISH_TITLE_MAX_LENGTH` signes ; prix, taille, pointure, couleur, lien et note respectent leurs bornes (R2) | `createWishDetails` |
| INV-002 | Seul l'auteur modifie, met de côté, remet, supprime son envie ou change sa photo, `WISH_RESERVED_TO_OWNER` (R5) | `WishAccessValidator.ensureAuthor` |
| INV-003 | On ne met de côté qu'une envie disponible et ne remet qu'une envie mise de côté, `WISH_STATUS_INVALID` (R9, R11) | `WishAccessValidator.ensureStatus` |
| INV-004 | On ne prend ni sa propre envie ni une envie mise de côté (R7, R9) | `WishAccessValidator.ensureClaimable` |
| INV-005 | Un seul claim vivant par envie | index unique partiel, `WISH_CLAIM_ALREADY_TAKEN` |
| INV-006 | Un événement ne porte jamais le contenu d'une envie ; un claim ne sort que comme `claimedByPartner` | événements de `domain/events/` |
| INV-007 | La photo d'une envie est un JPEG, PNG, WebP ou HEIC reconnu à ses octets, d'au plus `INSTANT_PHOTO_MAX_BYTES` (R2) | `WishPhotoContent.create` |
