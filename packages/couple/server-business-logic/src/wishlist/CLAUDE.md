# Envies

La liste d'envies de chaque partenaire (`Wish`, avec sa photo `WishPhoto` et « Remplir » par le port `WishLinkReader`), que l'autre voit et peut prendre en secret pour l'offrir (`WishClaim`, « Je m'en occupe », « A offrir », « Achete »), les envies mises de cote par leur auteur, et les etiquettes d'envies communes au couple (`WishLabel`).

## A lire avant de commencer

Glossaire :
@../../../../../docs/couple/business-rules/wishlist/glossary.md

Regles metier :
@../../../../../docs/couple/business-rules/wishlist/rules.md

Architecture :
@../../../../../docs/couple/architecture/wishlist/index.md

## Consignes de code

- Le secret (R7, decision 0061) tient au modele : aucune lecture d'une envie ne joint un `WishClaim`. Le seul lien est `WishClaimRepository.findClaimedWishIdsOf(coupleId, ownerId)`, filtre par celui qui lit, qui donne `claimedByMe` ; il vaut donc toujours `false` pour l'auteur. Ne jamais ajouter a `WishView` un champ qui depende du claim d'un autre (`claimed`, un compte, `claimedBy`), ni un code d'erreur qui change selon qu'une envie est prise.
- `WishClaimRepository.findByWish` est la seule lecture d'un claim sans son `ownerId` : elle sert les notifications de mise de cote, de remise et de retrait (R10 a R12), et sa reponse ne sort jamais vers l'auteur. Le claim ne part que dans `claimedByPartner`, donnee d'evenement lue par le relais de `messaging`.
- Seul l'auteur ecrit son envie (R5) : `WishAccessValidator.ensureAuthor` repond `WISH_RESERVED_TO_OWNER` (403), l'envie etant visible de l'autre. Un claim est prive a celui qui offre : l'auteur ou un autre couple recoit `WISH_CLAIM_NOT_FOUND`, comme sans claim.
- Supprimer une envie passe par une unite de travail : `save`, puis `WishClaimRepository.deleteOfWish`, sans evenement du claim. Supprimer une etiquette : `save`, puis `WishRepository.clearLabel`, versions des envies inchangees.
- Le tri de R4 se fait en base, sur `wishDesireRankOf(desireLevel)` puis la plus recente d'abord : le faux `WishInMemoryRepository` reprend le meme ordre (`__tests__/secondary/adapters/wish-order.ts`).
- Le titre, les details, le lien, la note et le nom d'une etiquette appartiennent au couple : jamais dans un evenement ni dans un log (`core.md` regle 33). Une adresse lue par `WishLinkReader` et une photo non plus.
- La photo (decision 0061) reprend les formats et le plafond de la photo instantanee : `InstantPhotoContentTypeEnum`, `detectInstantPhotoContentType` (deplace dans `@cocooning/couple-shared-kernel/enums` pour servir les deux contextes) et `INSTANT_PHOTO_MAX_BYTES`, references, jamais recopies (`core.md` regle 20). `WishPhotoContent.create` les applique (`WISH_PHOTO_INVALID`, `WISH_PHOTO_TOO_LARGE`).
- Chaque photo a un `photoId` neuf (`Wish.replacePhoto`, qui rend la cle du fichier) : le nouveau fichier est range avant `save`, l'ancien supprime apres par `WishPhotoFileService.discard`, comme `SendInstantPhotoUseCase` et `WithdrawInstantPhotoUseCase`. Changer ou retirer la photo publie `WishEditedEvent`, sans donnee.
- Avant de lire une adresse pour une envie, `WishPreconditionService.loadOwnWish` verifie l'auteur : le partenaire ne fait jamais lire une adresse a l'API (R5). « Remplir » (`PreviewWishLinkUseCase`) n'enregistre rien et prend la commande seule, sans contexte ; `toWishLinkPreview` ne garde que ce que le formulaire accepte tel quel (R3).

## Tests

- `givenWishOf(context, details)`, `givenSetAsideWishOf(context, details)`, `givenSetAside(wish)`, `givenClaimOf(giver, wish, purchased)` et `givenLabelOf(context, name, color)` (`__tests__/fixtures/wishlist-test.fakes.ts`) posent l'etat sans evenement de domaine, `SCARF` par defaut ; `SNEAKERS` (`wishlist-test.data.ts`) a tous ses details. `AS_A` est l'auteur, `AS_B` celui qui offre, `AS_STRANGER` un autre couple.
- Chaque lecture de l'auteur se compare avant et apres un claim de l'autre (R7) : `list-my-wishes`, `get-wish`, `set-wish-aside` (la vue de l'auteur est la meme qu'une envie soit prise ou non).
- `WishlistTestFakes` porte `fileStorage` (`InMemoryFileStorage`) et `wishLinkReader` (`FakeWishLinkReader`, `__tests__/secondary/adapters/` : `givenPage`, `givenImage`, `failWith`, `readAddresses`). `JPEG_PHOTO`, `PNG_PHOTO`, `GIF_IMAGE`, `SHOP_PAGE` et `SHOP_IMAGE` viennent de `wishlist-test.data.ts`. Le `photoId` suit l'evenement de la modification dans le compteur des identifiants (`idOf`).
