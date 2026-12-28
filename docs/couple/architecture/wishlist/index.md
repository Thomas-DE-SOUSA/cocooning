# Envies

Cette page décrit comment le contexte `wishlist` est construit : ses couches, ses use cases, la façon dont il garde secret « Je m'en occupe » et ses routes. À lire avant de modifier `packages/couple/server-business-logic/src/wishlist/`.

## Rôle et limites

`wishlist` porte la liste d'envies de chaque partenaire, que l'autre voit et peut prendre pour l'offrir sans que l'auteur le sache ([décision 0060](../../decisions/wishlist/0060-envies-du-couple.md)), avec trois agrégats : l'envie, le « Je m'en occupe » et l'étiquette d'envie ([décision 0061](../../decisions/wishlist/0061-modele-des-envies.md)). Un quatrième, l'idée de cadeau, garde les idées secrètes de chacun pour l'autre ([décisions 0066](../../decisions/wishlist/0066-idees-de-cadeaux.md) et [0067](../../decisions/wishlist/0067-modele-des-idees.md)). Le contexte reçoit le `coupleId` par un port étroit ([décision 0041](../../decisions/0041-couple-de-la-requete.md)) ; il ne notifie pas lui-même : ses événements de mise de côté, de remise et de retrait passent par l'outbox `wishlist_event` que le [relais de `messaging`](../messaging/relay.md) transforme en notifications.

Construit aujourd'hui : domaine et application, tables `wishlist_wish`, `wishlist_wish_claim`, `wishlist_wish_label`, `wishlist_gift_idea` et `wishlist_event` (voir [les tables](tables.md)), adaptateurs Prisma, contrat HTTP et trente-trois routes de l'API (dont douze pour les idées de cadeaux), notifications du partenaire qui offre, photo d'une envie et « Remplir » (voir [la lecture d'un lien](link-reading.md)). Côté PWA : la logique métier sans framework (`packages/couple/client-business-logic/src/wishlist/`, six ports, trente-trois use cases, formulaires), les gateways HTTP (`packages/couple/client-infrastructure/src/shared/wishlist/`, `createWishlistModule`) et les écrans du module web `wishlist` : « Mes envies », « Ses envies », « Mes idées » et « À offrir », la page d'une envie et celle d'une idée (`apps/couple/web/src/modules/wishlist/`).

## Comment c'est construit

| Élément | Rôle | Chemin |
|---|---|---|
| `Wish`, `WishClaim`, `WishLabel`, `GiftIdea` | Agrégats (voir [les agrégats](aggregate.md)) | `domain/models/` |
| `GiftIdeaId`, `GiftIdeaPhotoId`, `createGiftIdeaDetails`, `giftIdeaPhotoFileKey`, `existingGiftIdeaPhoto` | L'idée de cadeau (R14) : la fiche d'une envie sans étiquette, par les mêmes objets valeur ; photo de même forme, clé `<coupleId>/gift-idea-photos/<photoId>` ; `GIFT_IDEA_PHOTO_NOT_FOUND` sans photo | `domain/value-objects/` |
| `GiftIdeaRepository` | Port : `save`, `findOwnById` et `findAllOwn`, filtrées par `coupleId` et l'auteur ; les idées pas encore prévues d'abord, puis l'ordre de R4 ; aucune ne lit une envie ni un claim | `domain/ports/gift-idea.repository.ts` |
| `GiftIdeaPreconditionService`, `GiftIdeaStatusValidator`, `GiftIdeaPhotoFileService` | L'idée de celui qui lit (`GIFT_IDEA_NOT_FOUND`, R13, R16) ; l'état attendu (`GIFT_IDEA_STATUS_INVALID`, R15) ; le fichier de sa photo (`GIFT_IDEA_DATA_CORRUPTED` s'il manque) | `domain/services/` |
| `WishTitle`, `WishPrice`, `WishLink`, `WishNote`, `toWishShortDetail`, `createWishDetails` | Value objects et validation des détails saisis (R2) : titre de 1 à `WISH_TITLE_MAX_LENGTH`, prix en centimes de 0 à `WISH_PRICE_MAX_CENTS`, adresse `http(s)` d'au plus `WISH_LINK_MAX_LENGTH`, note d'au plus `WISH_NOTE_MAX_LENGTH`, taille, pointure et couleur d'au plus `WISH_DETAIL_MAX_LENGTH` | `domain/value-objects/` |
| `WishPhoto`, `WishPhotoId`, `WishPhotoContent`, `existingWishPhoto`, `wishPhotoFileKey` | La photo d'une envie (R2) : identifiant neuf à chaque photo, format lu dans les octets par `detectInstantPhotoContentType` et poids borné à `INSTANT_PHOTO_MAX_BYTES` comme une photo instantanée (`WISH_PHOTO_INVALID`, `WISH_PHOTO_TOO_LARGE`), clé de fichier `<coupleId>/wish-photos/<photoId>` | `domain/value-objects/` |
| `WishLinkPreview`, `toWishLinkPreview` | Ce que « Remplir » a lu (R3), réduit à ce que le formulaire accepte tel quel | `domain/value-objects/wish-link-preview.ts` |
| `WishDesireLevelEnum`, `WishStatusEnum`, `LabelColorEnum` | Niveau d'envie (R4), statut (R9), couleur d'étiquette commune à l'agenda, partagés avec la PWA | `packages/couple/shared-kernel/src/enums/` |
| `WishlistException` | Exception du contexte, codes de `WishlistExceptionCodeEnum` | `domain/exceptions/`, `packages/couple/contract/src/wishlist/exceptions/exception-codes.ts` |
| `WishRepository` | Port : `save`, `findById`, `findAllOf` (l'auteur), `findAllOfPartner` (les envies du couple que le lecteur n'a pas écrites), `findByIds`, `clearLabel` ; listes dans l'ordre de R4 ; aucune ne lit un claim | `domain/ports/wish.repository.ts` |
| `WishClaimRepository` | Port : `save` (`WISH_CLAIM_ALREADY_TAKEN` sur l'index unique), `findOwnByWish`, `findAllOwn`, `findClaimedWishIdsOf`, toutes filtrées par celui qui offre ; `findByWish`, pour les seules notifications ; `deleteOfWish` (R12) | `domain/ports/wish-claim.repository.ts` |
| `WishLabelRepository` | Port : comme `CalendarLabelRepository` | `domain/ports/wish-label.repository.ts` |
| `WishLinkReader` | Port : `preview(url)` pour « Remplir », `readImage(url)` pour l'image gardée ; refuse une adresse du réseau local (`WISH_LINK_FORBIDDEN`) et répond `WISH_LINK_UNREADABLE` à ce qu'il ne peut pas lire | `domain/ports/wish-link-reader.ts` |
| `WishPhotoFileService` | Range, supprime et lit le fichier d'une photo par le port `FileStorage` (`WISH_PHOTO_NOT_FOUND` sans photo, `WISH_DATA_CORRUPTED` si le fichier manque) | `domain/services/wish-photo-file.service.ts` |
| `WishPreconditionService`, `WishClaimPreconditionService`, `WishLabelPreconditionService` | L'envie du couple (`WISH_NOT_FOUND`), celle de l'auteur avant de lire une adresse (`loadOwnWish`), le claim de celui qui lit (`WISH_CLAIM_NOT_FOUND`), l'étiquette du couple et la place pour une de plus | `domain/services/` |
| `WishAccessValidator` | Auteur seul (`WISH_RESERVED_TO_OWNER`, R5), statut attendu (`WISH_STATUS_INVALID`), envie prenable (`WISH_CLAIM_OWN_WISH`, `WISH_CLAIM_WISH_SET_ASIDE`, R7, R9) | `domain/services/wish-access.validator.ts` |
| `ClaimedWishesService`, `wishDesireRankOf` | « À offrir » en deux lectures groupées ; rang du niveau pour le tri en base (R4) | `domain/services/` |
| `WishlistCoupleGuardService` | Construit l'`ExecutionContext`, sinon `WISH_COUPLE_NOT_PAIRED` | `application/services/` |
| Douze use cases des idées | `ListMyGiftIdeas`, `GetGiftIdea`, `CreateGiftIdea`, `EditGiftIdea`, `DeleteGiftIdea`, `PlanGiftIdea`, `UnplanGiftIdea`, `MarkGiftIdeaPurchased`, `SetGiftIdeaPhoto`, `SetGiftIdeaPhotoFromLink`, `RemoveGiftIdeaPhoto`, `GetGiftIdeaPhotoFile` ; aucun ne publie d'événement | `application/use-cases/` |
| `toGiftIdeaView` | Vue d'une idée, pour son auteur seul : la fiche, `planned`, `purchased`, `photoId` ; ni étiquette, ni auteur, ni claim | `application/mappers/gift-idea-view.mapper.ts` |
| Vingt et un use cases | `ListMyWishes`, `ListPartnerWishes`, `GetWish`, `CreateWish`, `EditWish`, `SetWishAside`, `RestoreWish`, `DeleteWish`, `ClaimWish`, `UnclaimWish`, `MarkWishClaimPurchased`, `ListMyWishClaims`, `ListWishLabels`, `CreateWishLabel`, `EditWishLabel`, `DeleteWishLabel`, `SetWishPhoto`, `SetWishPhotoFromLink`, `RemoveWishPhoto`, `GetWishPhotoFile`, `PreviewWishLink` | `application/use-cases/` |
| `toWishView`, `toWishClaimView`, `toWishLabelView`, `toWishPhotoFileView`, `toWishLinkPreviewView` | Vues : une envie, la même pour les deux partenaires, avec `isOwner`, `claimedByMe` et `photoId` ; les octets d'une photo et leur type, lu sur les octets gardés (une photo réduite en JPEG, [décision plateforme 0024](../../../platform/decisions/0024-photos-reduites-a-l-enregistrement.md)) ; ce que « Remplir » a lu ; un élément de « À offrir » (`wishClaimId`, `purchased`) ; une étiquette | `application/mappers/` |
| `WishPrismaRepository`, `WishClaimPrismaRepository`, `WishLabelPrismaRepository`, `GiftIdeaPrismaRepository`, `PairedCouplePrismaProvider` | Adaptateurs Prisma | `apps/couple/api/src/modules/wishlist/secondary/` |
| `FetchWishLinkReader`, `GuardedFetch`, `PublicAddressGuard` | Adaptateur `fetch` de `WishLinkReader` et sa garde (voir [la lecture d'un lien](link-reading.md)) | `apps/couple/api/src/modules/wishlist/secondary/providers/`, garde et lecture bornée dans `apps/couple/api/src/web-reading/` |

Les chemins sans préfixe partent de `packages/couple/server-business-logic/src/wishlist/`.

## Endpoints

Toutes les routes demandent une session puis un couple formé : le garde `WishlistCoupleGuard` pose l'`ExecutionContext`. Sans session `401`, sans couple formé `404` `WISH_COUPLE_NOT_PAIRED`. Une envie suit `WishResponseSchema` : `wishId`, `ownerId`, `isOwner`, `title`, `priceCents`, `size`, `shoeSize`, `color`, `link`, `note`, `desireLevel`, `labelId`, `status`, `claimedByMe`, `photoId` (`null` sans photo, neuf à chaque photo), `updatedAt` ; un élément de « À offrir » y ajoute `wishClaimId` et `purchased`.

| Route | Clé de `ApiRouterEnum` | Succès | Refus |
|---|---|---|---|
| `GET /wish-lists/mine` | `WISH_LIST_MINE` | `200`, `{ items }` dans l'ordre de R4 | aucun propre |
| `GET /wish-lists/partner` | `WISH_LIST_PARTNER` | `200`, `{ items }`, avec `claimedByMe` | aucun propre |
| `GET /wish-claims` | `WISH_CLAIM_LIST` | `200`, `{ items }` de « À offrir » | aucun propre |
| `POST /wishes`, corps `CreateWishRequestSchema` | `WISH_CREATE` | `201` | `422` détail invalide (R2) ; `404` `WISH_LABEL_NOT_FOUND` |
| `GET /wishes/:wishId` | `WISH_GET` | `200` | `404` `WISH_NOT_FOUND` |
| `PATCH /wishes/:wishId`, corps `EditWishRequestSchema` | `WISH_EDIT` | `200` | `403` `WISH_RESERVED_TO_OWNER` ; `404` ; `409` `WISH_VERSION_CONFLICT` ; `422` |
| `POST /wishes/:wishId/set-aside` | `WISH_SET_ASIDE` | `200` | `403` ; `404` ; `409` `WISH_STATUS_INVALID` |
| `POST /wishes/:wishId/restore` | `WISH_RESTORE` | `200` | `403` ; `404` ; `409` `WISH_STATUS_INVALID` |
| `DELETE /wishes/:wishId` | `WISH_DELETE` | `204` | `403` ; `404` |
| `POST /wishes/:wishId/claim` | `WISH_CLAIM` | `201`, élément de « À offrir » | `403` `WISH_CLAIM_OWN_WISH` ; `404` ; `409` `WISH_CLAIM_WISH_SET_ASIDE`, `WISH_CLAIM_ALREADY_TAKEN` |
| `DELETE /wishes/:wishId/claim` | `WISH_UNCLAIM` | `204` | `404` `WISH_CLAIM_NOT_FOUND` |
| `PATCH /wishes/:wishId/claim`, corps `{ purchased }` | `WISH_CLAIM_PURCHASE_MARK` | `200`, élément de « À offrir » | `404` `WISH_CLAIM_NOT_FOUND` ; `422` |
| `PUT /wishes/:wishId/photo`, `multipart/form-data` champ `WISH_PHOTO_FORM_FIELD` | `WISH_PHOTO_UPLOAD` | `200`, l'envie avec son nouveau `photoId` | `403` ; `404` ; `409` `WISH_VERSION_CONFLICT` ; `422` `WISH_PHOTO_INVALID`, `WISH_PHOTO_TOO_LARGE` |
| `PUT /wishes/:wishId/photo/from-link`, corps `{ imageUrl }` | `WISH_PHOTO_FROM_LINK` | `200`, l'envie avec son nouveau `photoId` | `403` (sans lire l'adresse) ; `404` ; `422` `WISH_LINK_FORBIDDEN`, `WISH_LINK_UNREADABLE`, `WISH_PHOTO_INVALID`, `WISH_PHOTO_TOO_LARGE` |
| `GET /wishes/:wishId/photo` | `WISH_PHOTO_FILE_GET` | `200`, les octets avec leur type, aux deux partenaires | `404` `WISH_NOT_FOUND`, `WISH_PHOTO_NOT_FOUND` |
| `DELETE /wishes/:wishId/photo` | `WISH_PHOTO_REMOVE` | `204` | `403` ; `404` `WISH_PHOTO_NOT_FOUND` |
| `POST /wish-link-previews`, corps `{ url }` | `WISH_LINK_PREVIEW` | `200`, `{ title, imageUrl, priceCents }`, `null` pour ce que la page ne donne pas ; rien n'est enregistré | `422` `WISH_LINK_FORBIDDEN`, `WISH_LINK_UNREADABLE`, adresse invalide |
| `GET /wish-labels`, `POST /wish-labels`, `PATCH /wish-labels/:wishLabelId`, `DELETE /wish-labels/:wishLabelId` | `WISH_LABEL_LIST`, `_CREATE`, `_EDIT`, `_DELETE` | `200`, `201`, `200`, `204` | `404` `WISH_LABEL_NOT_FOUND` ; `409` `WISH_LABEL_LIMIT_REACHED`, `WISH_LABEL_VERSION_CONFLICT` ; `422` |

Une idée de cadeau suit `GiftIdeaResponseSchema` : `giftIdeaId`, `title`, `priceCents`, `size`, `shoeSize`, `color`, `link`, `note`, `desireLevel`, `planned`, `purchased`, `photoId`, `updatedAt`. Chaque route ne répond qu'à l'auteur de l'idée : l'autre partenaire, un autre couple ou une idée inconnue reçoivent le même `404` `GIFT_IDEA_NOT_FOUND` (R13, R16).

| Route | Clé de `ApiRouterEnum` | Succès | Refus |
|---|---|---|---|
| `GET /gift-ideas` | `GIFT_IDEA_LIST` | `200`, `{ items }` de celui qui lit : pas encore prévues d'abord, puis par niveau, la plus récente d'abord | aucun propre |
| `POST /gift-ideas`, corps `CreateGiftIdeaRequestSchema` | `GIFT_IDEA_CREATE` | `201` | `422` (R14) |
| `GET /gift-ideas/:giftIdeaId` | `GIFT_IDEA_GET` | `200` | `404` |
| `PATCH /gift-ideas/:giftIdeaId`, corps `EditGiftIdeaRequestSchema` | `GIFT_IDEA_EDIT` | `200` | `404` ; `409` `GIFT_IDEA_VERSION_CONFLICT` ; `422` |
| `DELETE /gift-ideas/:giftIdeaId` | `GIFT_IDEA_DELETE` | `204` | `404` |
| `POST /gift-ideas/:giftIdeaId/plan` | `GIFT_IDEA_PLAN` | `200` | `404` ; `409` `GIFT_IDEA_STATUS_INVALID` |
| `DELETE /gift-ideas/:giftIdeaId/plan` | `GIFT_IDEA_UNPLAN` | `204` | `404` ; `409` `GIFT_IDEA_STATUS_INVALID` |
| `PATCH /gift-ideas/:giftIdeaId/purchase`, corps `{ purchased }` | `GIFT_IDEA_PURCHASE_MARK` | `200` | `404` ; `409` `GIFT_IDEA_STATUS_INVALID` ; `422` |
| `PUT /gift-ideas/:giftIdeaId/photo`, `multipart/form-data` champ `WISH_PHOTO_FORM_FIELD` | `GIFT_IDEA_PHOTO_UPLOAD` | `200`, l'idée avec son nouveau `photoId` | `404` ; `422` `WISH_PHOTO_INVALID`, `WISH_PHOTO_TOO_LARGE` |
| `PUT /gift-ideas/:giftIdeaId/photo/from-link`, corps `{ imageUrl }` | `GIFT_IDEA_PHOTO_FROM_LINK` | `200` | `404` (sans lire l'adresse) ; `422` `WISH_LINK_FORBIDDEN`, `WISH_LINK_UNREADABLE`, `WISH_PHOTO_INVALID`, `WISH_PHOTO_TOO_LARGE` |
| `GET /gift-ideas/:giftIdeaId/photo` | `GIFT_IDEA_PHOTO_FILE_GET` | `200`, les octets avec leur type | `404` `GIFT_IDEA_NOT_FOUND`, `GIFT_IDEA_PHOTO_NOT_FOUND` |
| `DELETE /gift-ideas/:giftIdeaId/photo` | `GIFT_IDEA_PHOTO_REMOVE` | `204` | `404` `GIFT_IDEA_NOT_FOUND`, `GIFT_IDEA_PHOTO_NOT_FOUND` |

## Points d'attention

- **Le secret tient au modèle.** Aucune table ni relation Prisma ne lie une envie à son claim ; `claimedByMe` vient d'une lecture des claims filtrée par celui qui lit. L'auteur reçoit donc la même réponse, sur chaque route, qu'une envie soit prise ou non : `wishlist-claim-secret.e2e-spec.ts` le vérifie route par route.
- **Prendre une envie ne la change pas.** Un claim est un autre agrégat : la version et `updatedAt` de l'envie ne bougent pas, sinon l'auteur verrait un changement.
- **Deux « Je m'en occupe » au même instant.** L'index unique partiel `(couple_id, wish_id)` des claims vivants en garde un, l'autre reçoit `409` `WISH_CLAIM_ALREADY_TAKEN` (`wishlist-concurrency.e2e-spec.ts`). Une mise de côté au même instant qu'un claim n'est pas verrouillée : le claim peut passer, limite acceptée pour deux utilisateurs.
- **Les notifications.** Mettre de côté, remettre ou supprimer lit le claim de l'envie et écrit `claimedByPartner` dans l'événement ; le relais de `messaging` en fait `WISH_SET_ASIDE`, `WISH_AVAILABLE_AGAIN` ou `WISH_WITHDRAWN` pour l'autre partenaire seulement (R10 à R12).
- **Le contenu appartient au couple.** Aucun événement ni log ne porte les détails, le lien, la note, le nom d'une étiquette, une adresse lue par « Remplir » ni une photo (`core.md` règle 33). Le titre d'une envie est dans ses événements (`WishFactData`), pour la notification de l'autre partenaire ([décision 0081](../../decisions/messaging/0081-modele-des-notifications-communes.md)), jamais dans un log. Changer ou retirer la photo écrit `WishEditedEvent`, avec le titre.
- **Une photo, un fichier.** Le nouveau fichier est rangé avant l'envie, l'ancien supprimé après : un échec laisse un fichier que rien ne lit, jamais une photo sans octets. Le `photoId` change à chaque photo, la PWA peut donc garder une photo en cache par son `photoId`.
- **Les idées de cadeaux restent secrètes.** Toute requête de `GiftIdeaPrismaRepository` filtre sur `couple_id` et `owner_id` de celui qui lit, aucune ne touche une envie ni un claim, et aucune ligne n'entre dans `wishlist_event` : rien ne peut notifier l'autre. `gift-idea-secret.e2e-spec.ts` joue chaque route depuis l'autre partenaire. « Remplir » reste `POST /wish-link-previews`.
- **« Remplir » puis l'image.** Rien n'est enregistré par « Remplir » (R3). L'image gardée est téléchargée après l'enregistrement de la fiche, par `WISH_PHOTO_FROM_LINK` : un refus laisse la fiche sans photo.

## Décisions liées

- [Décision 0060](../../decisions/wishlist/0060-envies-du-couple.md) : les envies du couple
- [Décision 0061](../../decisions/wishlist/0061-modele-des-envies.md) : le modèle des envies
- [Décision 0066](../../decisions/wishlist/0066-idees-de-cadeaux.md) : mes idées de cadeaux, secrètes
- [Décision 0067](../../decisions/wishlist/0067-modele-des-idees.md) : le modèle des idées
- [Décision 0041](../../decisions/0041-couple-de-la-requete.md) : le couple de la requête vient de `pairing`
- [Décision 0051](../../decisions/messaging/0051-relais-des-notifications.md) : relais des notifications
