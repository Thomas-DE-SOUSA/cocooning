# Règles des envies

Ce que le couple veut que l'app impose aux envies. À lire avant de toucher au contexte `wishlist` ou à la section « Envies » de l'onglet Listes. Les lignes « Dans le code » se remplissent avec chaque lot.

## La liste

### R1. Chacun a sa liste d'envies, que l'autre voit

J'ajoute mes envies à ma liste ; mon âme sœur la voit dans « Ses envies », sans pouvoir la changer. Une envie est à moi et à notre couple.

- Dans le code : `Wish.create` (`ownerId` et `coupleId` de l'`ExecutionContext`) ; `ListMyWishesUseCase` (`WishRepository.findAllOf`) et `ListPartnerWishesUseCase` (`findAllOfPartner`, les envies du couple que le lecteur n'a pas écrites) ; `WishPreconditionService.loadWish` répond `WISH_NOT_FOUND` à un autre couple. Les listes demandent un couple formé (`WishlistCoupleGuardService`, `WISH_COUPLE_NOT_PAIRED`).
- Source : [décision 0060](../../decisions/wishlist/0060-envies-du-couple.md), [décision 0018](../../decisions/0018-portee-par-couple-et-proprietaire.md). Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R2. Une envie a un titre, le reste est facultatif

Je donne toujours un titre à une envie : les espaces autour ne comptent pas, un titre vide est refusé, 120 signes au plus. Je peux ajouter une photo, un lien, un prix en euros, une taille, une pointure, une couleur et une note de 2 000 signes au plus.

- Dans le code : `createWishDetails` (`WishTitle`, `WishPrice` en centimes d'euro, `toWishShortDetail` pour la taille, la pointure et la couleur, `WishLink` en `http(s)`, `WishNote`), bornes de `@cocooning/couple-shared-kernel/limits` (`WISH_TITLE_MAX_LENGTH`, `WISH_PRICE_MAX_CENTS`, `WISH_DETAIL_MAX_LENGTH`, `WISH_LINK_MAX_LENGTH`, `WISH_NOTE_MAX_LENGTH`) ; `WishDetailsSchema` du contrat coupe et borne de même.
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R3. « Remplir » lit la page du lien

Avec un lien, « Remplir » préremplit le titre, la photo et le prix quand la page les donne. Rien n'est enregistré avant que je valide la fiche, et je peux tout changer.

- Source : décision 0060, [décision 0015](../../decisions/0015-enrichissement-des-envies.md). Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R4. Un niveau d'envie trie la liste

Chaque envie est un « Coup de cœur », une « Très envie » ou une « Petite envie ». Les listes montrent les coups de cœur d'abord, puis la plus récente d'abord dans chaque niveau.

- Dans le code : `WishDesireLevelEnum` (`HIGH`, `MEDIUM`, `LOW`) ; le tri se fait dans la requête sur `desire_rank` (`wishDesireRankOf`) puis `created_at` décroissant (`WishPrismaRepository`).
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R5. Seul l'auteur change son envie

Je modifie, mets de côté, remets ou supprime mes envies ; mon âme sœur ne peut que les regarder et les prendre. Une envie offerte reste jusqu'à ce que je la retire.

- Dans le code : `Wish.edit`, `setAside`, `restore` et `delete` vérifient l'auteur par `WishAccessValidator.ensureAuthor` (`WISH_RESERVED_TO_OWNER`, 403) ; `EditWishUseCase`, `SetWishAsideUseCase`, `RestoreWishUseCase`, `DeleteWishUseCase`.
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

## Étiquettes

### R6. Les étiquettes d'envies sont communes au couple

Nous avons une seule liste d'étiquettes d'envies (« Vêtements », « Déco », « Sport »), chacune un nom de 1 à 30 signes et une couleur parmi les huit de l'agenda. Je pose une étiquette, ou aucune, sur mon envie, et je filtre ma liste ou celle de l'autre par étiquette. Supprimer une étiquette garde ses envies, sans étiquette.

- Dans le code : agrégat `WishLabel`, `WishLabelName`, `LabelColorEnum` (commun à l'agenda, décision 0061), `ListWishLabelsUseCase`, `CreateWishLabelUseCase`, `EditWishLabelUseCase`, `DeleteWishLabelUseCase` ; au plus `WISH_LABEL_MAX_COUNT` étiquettes (`WISH_LABEL_LIMIT_REACHED`) ; une étiquette supprimée est retirée de ses envies dans la même unité de travail (`WishRepository.clearLabel`). Le filtre par étiquette se fera dans la PWA sur `labelId`.
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

## Offrir en secret

### R7. « Je m'en occupe » reste secret

Je prends une envie disponible de mon âme sœur pour la lui offrir. Elle ne le voit jamais : ni sur sa liste, ni dans sa fiche, ni par une notification. Je peux la reprendre (« Je ne m'en occupe plus »). Je ne peux pas prendre ma propre envie.

- Dans le code : agrégat `WishClaim` (`ownerId` = celui qui offre), `ClaimWishUseCase` (`WishAccessValidator.ensureClaimable` : `WISH_CLAIM_OWN_WISH`, `WISH_CLAIM_WISH_SET_ASIDE`), `UnclaimWishUseCase` ; aucune lecture d'une envie ne joint un claim : `claimedByMe` vient de `WishClaimRepository.findClaimedWishIdsOf`, filtré par celui qui lit (décision 0061). L'auteur reçoit `WISH_CLAIM_NOT_FOUND` comme sans claim ; `wishlist-claim-secret.e2e-spec.ts` compare chaque réponse de l'auteur avant et après un claim.
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R8. « À offrir » rassemble ce que j'ai pris

« À offrir » liste les envies de l'autre que j'ai prises, avec combien restent à acheter et leur total. Je coche « Acheté » quand c'est fait ; l'autre ne le voit pas.

- Dans le code : `ListMyWishClaimsUseCase` (`ClaimedWishesService`, les claims de celui qui lit et leurs envies), `MarkWishClaimPurchasedUseCase` (`WishClaim.markPurchased`) ; la vue `WishClaimView` porte `purchased` et le prix, la PWA compte le reste à acheter et le total.
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

## Mettre de côté

### R9. Je mets de côté une envie que je compte m'acheter

Par un appui long sur mon envie, je la mets de côté. Mon âme sœur la voit grisée, « Mis de côté », et ne peut plus la prendre. Elle reste dans ma liste.

- Dans le code : `Wish.setAside` (`WishStatusEnum.SET_ASIDE`, `WISH_STATUS_INVALID` si elle l'est déjà), `SetWishAsideUseCase` ; l'envie reste dans les deux listes avec son statut ; `WishClaim.create` refuse une envie mise de côté.
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R10. Celui qui comptait l'offrir est prévenu, en secret

Si mon âme sœur l'avait prise, elle reste grisée dans son « À offrir » (« ne l'achète pas ») et son téléphone affiche « Ton âme sœur a mis de côté un cadeau que tu comptais offrir », sans le titre. Moi, je ne sais pas qu'elle l'avait prise.

- Dans le code : `SetWishAsideUseCase` lit le claim (`WishClaimRepository.findByWish`) et `WishSetAsideEvent` porte `claimedByPartner` ; le relais de `messaging` en fait `WISH_SET_ASIDE` pour l'autre partenaire seulement (`push-notification-plan.ts`), phrase dans `apps/couple/web/src/i18n/locales/fr/messaging/push.json`, sans titre. Le claim reste : l'envie apparaît `SET_ASIDE` dans « À offrir ».
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R11. Je la remets dans mes envies sans la recréer

Si je ne me l'achète pas, un appui long la remet dans mes envies : elle redevient disponible. Si mon âme sœur l'avait prise, elle la retrouve normale dans « À offrir » et reçoit « Un cadeau que tu comptais offrir est de nouveau disponible ».

- Dans le code : `Wish.restore`, `RestoreWishUseCase`, `WishRestoredEvent` avec `claimedByPartner`, notification `WISH_AVAILABLE_AGAIN`.
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R12. Supprimer une envie prise et pas encore achetée prévient

Si je supprime une envie que mon âme sœur avait prise sans l'avoir achetée, elle reçoit « Ton âme sœur a retiré un cadeau que tu comptais offrir ». Achetée, ou pas prise, l'envie disparaît sans notification.

- Dans le code : `Wish.delete` (suppression douce) et `DeleteWishUseCase`, qui supprime le claim dans la même unité de travail (`WishClaimRepository.deleteOfWish`) ; `WishWithdrawnEvent` porte `claimedByPartner` seulement pour un claim pas encore acheté, notification `WISH_WITHDRAWN`.
- Source : décision 0060, choix proposé par Claude et retenu avec le « go ». Validée par : Thomas De Sousa, 2026-12-02 (« go »).

## Cas et exceptions

| Situation | Ce qui s'applique |
|---|---|
| Modifier, mettre de côté, remettre ou supprimer l'envie de l'autre | Refusé, `403` `WISH_RESERVED_TO_OWNER` (R5) |
| Prendre sa propre envie | Refusé, `403` `WISH_CLAIM_OWN_WISH` (R7), qu'elle soit prise ou non par l'autre |
| Prendre une envie mise de côté | Refusé, `409` `WISH_CLAIM_WISH_SET_ASIDE` (R9) |
| Deux « Je m'en occupe » de la même envie, même au même instant | Le second refusé, `409` `WISH_CLAIM_ALREADY_TAKEN` |
| Mettre de côté une envie déjà mise de côté, remettre une envie disponible | Refusé, `409` `WISH_STATUS_INVALID` |
| Lire qui a pris mon envie | Impossible : rien ne le dit, ni réponse ni notification (R7) ; « Je ne m'en occupe plus » ou « Acheté » sur mon envie répondent `404` `WISH_CLAIM_NOT_FOUND`, comme sans claim |
| Envie d'un autre couple, inconnue ou supprimée | Refusée, `404` `WISH_NOT_FOUND` |
| Toute action sans couple formé | Refusée, `404` `WISH_COUPLE_NOT_PAIRED` |
| Titre vide ou trop long, prix négatif, fractionnaire ou trop grand, taille, pointure ou couleur trop longue, lien qui n'est pas une adresse `http(s)`, note trop longue | Refusé, `422` (`WISH_TITLE_INVALID`, `WISH_PRICE_INVALID`, `WISH_DETAIL_INVALID`, `WISH_LINK_INVALID`, `WISH_NOTE_INVALID`, ou la validation du contrat) (R2) |
| Étiquette d'un autre couple ou supprimée | Refusée, `404` `WISH_LABEL_NOT_FOUND` (R6) |
| Une étiquette de plus que `WISH_LABEL_MAX_COUNT` | Refusée, `409` `WISH_LABEL_LIMIT_REACHED` (R6) |
| Deux modifications de la même envie, du même claim ou de la même étiquette au même instant | La seconde refusée, `409` `WISH_VERSION_CONFLICT`, `WISH_CLAIM_VERSION_CONFLICT` ou `WISH_LABEL_VERSION_CONFLICT` |
| Supprimer une envie prise et achetée, ou pas prise | Aucune notification (R12) |

## Voir aussi

- [Glossaire des envies](glossary.md)
