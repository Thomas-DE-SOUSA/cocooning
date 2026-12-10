# Règles des envies

Ce que le couple veut que l'app impose aux envies. À lire avant de toucher au contexte `wishlist` ou à l'onglet « Wishlist ». Les lignes « Dans le code » se remplissent avec chaque lot.

## La liste

### R1. Chacun a sa liste d'envies, que l'autre voit

J'ajoute mes envies à ma liste ; mon âme sœur la voit dans « Ses envies », sans pouvoir la changer. Une envie est à moi et à notre couple.

- Dans le code : `Wish.create` (`ownerId` et `coupleId` de l'`ExecutionContext`) ; `ListMyWishesUseCase` (`WishRepository.findAllOf`) et `ListPartnerWishesUseCase` (`findAllOfPartner`, les envies du couple que le lecteur n'a pas écrites) ; `WishPreconditionService.loadWish` répond `WISH_NOT_FOUND` à un autre couple. Les listes demandent un couple formé (`WishlistCoupleGuardService`, `WISH_COUPLE_NOT_PAIRED`). Écran (décisions 0062, 0063) : onglet « Wishlist », `/wishlist?view=MINE` ou `PARTNER` (module web `wishlist`, `loadWishlist`, `presentWishlistPage`, `WishesGridView`), page d'une envie `/wishlist/:wishId` (`loadWish`, `presentWishPage`, `WishDetailView`) ; une envie inconnue ou d'un autre couple renvoie vers « Mes envies ».
- Source : [décision 0060](../../decisions/wishlist/0060-envies-du-couple.md), [décision 0018](../../decisions/0018-portee-par-couple-et-proprietaire.md). Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R2. Une envie a un titre, le reste est facultatif

Je donne toujours un titre à une envie : les espaces autour ne comptent pas, un titre vide est refusé, 120 signes au plus. Je peux ajouter une photo, un lien, un prix en euros, une taille, une pointure, une couleur et une note de 2 000 signes au plus.

- Dans le code : `createWishDetails` (`WishTitle`, `WishPrice` en centimes d'euro, `toWishShortDetail` pour la taille, la pointure et la couleur, `WishLink` en `http(s)`, `WishNote`), bornes de `@cocooning/couple-shared-kernel/limits` (`WISH_TITLE_MAX_LENGTH`, `WISH_PRICE_MAX_CENTS`, `WISH_DETAIL_MAX_LENGTH`, `WISH_LINK_MAX_LENGTH`, `WISH_NOTE_MAX_LENGTH`) ; `WishDetailsSchema` du contrat coupe et borne de même. La photo (`WishPhoto`, [décision 0061](../../decisions/wishlist/0061-modele-des-envies.md)) a les formats et le plafond d'une photo instantanée : `WishPhotoContent.create` lit le format dans les premiers octets (`detectInstantPhotoContentType`, `InstantPhotoContentTypeEnum`) et borne le poids à `INSTANT_PHOTO_MAX_BYTES` (refus `WISH_PHOTO_INVALID`, `WISH_PHOTO_TOO_LARGE`) ; multer s'arrête à la même borne. `Wish.replacePhoto` donne à chaque photo un nouvel identifiant (`photoId` de la réponse) et son fichier est rangé par `FileStorage` sous `<coupleId>/wish-photos/<photoId>` avant l'enregistrement de l'envie, l'ancien fichier supprimé après (`SetWishPhotoUseCase`) ; `RemoveWishPhotoUseCase` l'enlève, `DeleteWishUseCase` supprime le fichier avec l'envie. Les deux partenaires lisent la photo (`GetWishPhotoFileUseCase`), un autre couple reçoit `WISH_NOT_FOUND`. Côté PWA, `createWishFormSchema(t)` (`packages/couple/client-business-logic/src/wishlist/`) applique les mêmes bornes ; le prix se tape en euros (« 12 », « 12,5 », « 1 299,99 € ») et part en centimes (`toEuroCents` du sous-chemin `shared`), une saisie facultative vide part en `null`, et `formatEuroCents` l'affiche en euros ; la photo part en `multipart/form-data` (`ApiWishPhotosGateway`), ses octets reviennent refusés hors des formats d'une photo instantanée. Écran : feuille « Nouvelle envie » ou « Modifier l'envie » (`WishSheetView`, `useWishSheet`), photo choisie sur le téléphone (poids seul vérifié, `presentWishPhotoRefusalKey`, puis revérifié par la server action, `FormData` sous la limite de `next.config.ts`), servie par `/api/wishes/:wishId/photo?v=<photoId>` sans cache (`toPhotoFileResponse`, `isCouplePhotoRequest` du service worker).
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R3. « Remplir » lit la page du lien

Avec un lien, « Remplir » préremplit le titre, la photo et le prix quand la page les donne. Rien n'est enregistré avant que je valide la fiche, et je peux tout changer.

- Dans le code : `PreviewWishLinkUseCase` lit la page par le port `WishLinkReader` (`preview`) et n'enregistre rien ; `toWishLinkPreview` ne garde que ce que le formulaire accepte tel quel (titre ramené à une ligne et coupé à `WISH_TITLE_MAX_LENGTH`, image `http(s)`, prix entier en centimes). L'adaptateur `FetchWishLinkReader` lit sans IA le `Product` JSON-LD de la page, puis ses balises Open Graph (`og:title`, `og:image`, `product:price:amount`), puis son `<title>` ; seul un prix en euros remplit le prix. Quand l'auteur garde l'image trouvée, la PWA enregistre d'abord la fiche, puis `SetWishPhotoFromLinkUseCase` télécharge l'image et la range comme une photo du téléphone : si elle ne peut pas l'être (`WISH_LINK_FORBIDDEN`, `WISH_LINK_UNREADABLE`, `WISH_PHOTO_INVALID`, `WISH_PHOTO_TOO_LARGE`, tous `422`), la fiche reste enregistrée sans photo et la PWA dit « photo introuvable ». L'adresse est refusée si elle n'est pas `http(s)` ou mène au réseau local, à chaque redirection (`PublicAddressGuard`, décision 0061). Côté PWA, `PreviewWishLinkUseCase` puis, après `CreateWishUseCase`, `SetWishPhotoFromLinkUseCase` ; le lien est vérifié `http(s)` par `WebAddressSchema` du contrat avant tout appel. Écran : « Remplir » (`useWishLinkFill`) remplit titre et prix et garde l'image sans l'afficher ; `useWishSave` enregistre la fiche puis demande `setPhotoFromLink` ; un refus `VALIDATION_ERROR` laisse la fiche et dit « Envie enregistrée, photo introuvable » (`useWishSheetFeedback`).
- Source : décision 0060, [décision 0015](../../decisions/0015-enrichissement-des-envies.md). Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R4. Un niveau d'envie trie la liste

Chaque envie est un « Coup de cœur », une « Très envie » ou une « Petite envie ». Les listes montrent les coups de cœur d'abord, puis la plus récente d'abord dans chaque niveau.

- Dans le code : `WishDesireLevelEnum` (`HIGH`, `MEDIUM`, `LOW`) ; le tri se fait dans la requête sur `desire_rank` (`wishDesireRankOf`) puis `created_at` décroissant (`WishPrismaRepository`). Côté PWA, la liste garde l'ordre de l'API ; `wishHeartCount` donne trois, deux ou un cœur, et le formulaire propose « Très envie » par défaut. Écran : trois cœurs sur chaque carte (`WishHearts`), « À quel point ? » dans la feuille (`WishDesireLevelPicker`).
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R5. Seul l'auteur change son envie

Je modifie, mets de côté, remets ou supprime mes envies ; mon âme sœur ne peut que les regarder et les prendre. Une envie offerte reste jusqu'à ce que je la retire.

- Dans le code : `Wish.edit`, `setAside`, `restore` et `delete` vérifient l'auteur par `WishAccessValidator.ensureAuthor` (`WISH_RESERVED_TO_OWNER`, 403) ; `EditWishUseCase`, `SetWishAsideUseCase`, `RestoreWishUseCase`, `DeleteWishUseCase`. Écran : seules mes cartes s'ouvrent à l'appui long, seule ma page montre « Mettre de côté », « Modifier », « Supprimer » (`WishRoleEnum.OWNER`, `WishCard.edition`).
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

## Étiquettes

### R6. Les étiquettes d'envies sont communes au couple

Nous avons une seule liste d'étiquettes d'envies (« Vêtements », « Déco », « Sport »), chacune un nom de 1 à 30 signes et une couleur parmi les huit de l'agenda. Je pose une étiquette, ou aucune, sur mon envie, et je filtre ma liste ou celle de l'autre par étiquette. Supprimer une étiquette garde ses envies, sans étiquette.

- Dans le code : agrégat `WishLabel`, `WishLabelName`, `LabelColorEnum` (commun à l'agenda, décision 0061), `ListWishLabelsUseCase`, `CreateWishLabelUseCase`, `EditWishLabelUseCase`, `DeleteWishLabelUseCase` ; au plus `WISH_LABEL_MAX_COUNT` étiquettes (`WISH_LABEL_LIMIT_REACHED`) ; une étiquette supprimée est retirée de ses envies dans la même unité de travail (`WishRepository.clearLabel`). Côté PWA : le filtre par étiquette `filterWishesByLabel(wishes, labelId)` (aucune étiquette choisie : toute la liste), `createWishLabelFormSchema(t)` et les quatre use cases de `WishLabelsGateway`. Écran : étiquettes « Toutes » puis une par étiquette au-dessus de la grille, en pointillés, distinctes des trois vues (`WishLabelFilter`, `useWishLabelFilter`, décision 0063) ; étiquette choisie dans la feuille, créée dans une feuille imbriquée (`WishLabelChips`, `NewWishLabelDrawerContainer`). Renommer ou supprimer une étiquette n'a pas encore d'écran.
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

## Offrir en secret

### R7. « Je m'en occupe » reste secret

Je prends une envie disponible de mon âme sœur pour la lui offrir. Elle ne le voit jamais : ni sur sa liste, ni dans sa fiche, ni par une notification. Je peux la reprendre (« Je ne m'en occupe plus »). Je ne peux pas prendre ma propre envie.

- Dans le code : agrégat `WishClaim` (`ownerId` = celui qui offre), `ClaimWishUseCase` (`WishAccessValidator.ensureClaimable` : `WISH_CLAIM_OWN_WISH`, `WISH_CLAIM_WISH_SET_ASIDE`), `UnclaimWishUseCase` ; aucune lecture d'une envie ne joint un claim : `claimedByMe` vient de `WishClaimRepository.findClaimedWishIdsOf`, filtré par celui qui lit (décision 0061). L'auteur reçoit `WISH_CLAIM_NOT_FOUND` comme sans claim ; `wishlist-claim-secret.e2e-spec.ts` compare chaque réponse de l'auteur avant et après un claim. Côté PWA, `ClaimWishUseCase` et `UnclaimWishUseCase` ; le client ne sait d'un claim que `claimedByMe` et « À offrir ». Écran : « Je m'en occupe » seulement sur une envie disponible de l'autre (`WishRoleEnum.CLAIMABLE`), « Je ne m'en occupe plus » sur une envie que j'ai prise (`CLAIMED_BY_ME`, badge « Tu t'en occupes » sur sa carte), rien sur une envie mise de côté.
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R8. « À offrir » rassemble ce que j'ai pris

« À offrir » liste les envies de l'autre que j'ai prises, avec combien restent à acheter et leur total. Je coche « Acheté » quand c'est fait ; l'autre ne le voit pas.

- Dans le code : `ListMyWishClaimsUseCase` (`ClaimedWishesService`, les claims de celui qui lit et leurs envies), `MarkWishClaimPurchasedUseCase` (`WishClaim.markPurchased`) ; la vue `WishClaimView` porte `purchased` et le prix, la PWA compte le reste à acheter et le total. Côté PWA, `presentGiftsSummary` : reste à acheter = ni « Acheté » ni mis de côté (R10), un cadeau sans prix compte sans rien ajouter au total ; « Acheté » par `MarkWishClaimPurchasedUseCase`. Écran : vue « À offrir » (`/wishlist?view=GIFTS`, `GiftsView`, `presentGifts`), « À offrir · N » sur son onglet, case « Acheté » (`PurchaseBox`, `wishlistWishClaimPurchaseMarkAction`).
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

## Mettre de côté

### R9. Je mets de côté une envie que je compte m'acheter

Par un appui long sur mon envie, je la mets de côté. Mon âme sœur la voit grisée, « Mis de côté », et ne peut plus la prendre. Elle reste dans ma liste.

- Dans le code : `Wish.setAside` (`WishStatusEnum.SET_ASIDE`, `WISH_STATUS_INVALID` si elle l'est déjà), `SetWishAsideUseCase` ; l'envie reste dans les deux listes avec son statut ; `WishClaim.create` refuse une envie mise de côté. Écran : appui long sur ma carte (`useLongPress`, décision 0062) ou ma page, « Mettre de côté » ; une envie mise de côté est grisée, en pointillés, avec « Mis de côté » sur sa photo.
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R10. Celui qui comptait l'offrir est prévenu, en secret

Si mon âme sœur l'avait prise, elle reste grisée dans son « À offrir » (« ne l'achète pas ») et son téléphone affiche « Cadeau mis de côté : Ton âme sœur a mis de côté « Écharpe », que tu comptais offrir » (décision 0080). Moi, je ne sais pas qu'elle l'avait prise.

- Dans le code : `SetWishAsideUseCase` lit le claim (`WishClaimRepository.findByWish`) et `WishSetAsideEvent` porte `claimedByPartner` ; le relais de `messaging` en fait `WISH_SET_ASIDE` pour l'autre partenaire seulement (`push-notification-rules-wishlist.ts`), avec le titre de l'envie (`WishClaimNoticeData`), phrase dans `apps/couple/web/src/i18n/locales/fr/messaging/push.json`. Le claim reste : l'envie apparaît `SET_ASIDE` dans « À offrir ». Écran : dans « À offrir », l'envie reste grisée avec « Mis de côté pour l'instant : ne l'achète pas. Il reste dans ta liste. », sans case « Acheté ».
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R11. Je la remets dans mes envies sans la recréer

Si je ne me l'achète pas, un appui long la remet dans mes envies : elle redevient disponible. Si mon âme sœur l'avait prise, elle la retrouve normale dans « À offrir » et reçoit « Un cadeau que tu comptais offrir est de nouveau disponible ».

- Dans le code : `Wish.restore`, `RestoreWishUseCase`, `WishRestoredEvent` avec `claimedByPartner`, notification `WISH_AVAILABLE_AGAIN`. Écran : « Remettre dans mes envies » dans la feuille de l'appui long ou sur ma page.
- Source : décision 0060. Validée par : Thomas De Sousa, 2026-12-02 (« go »).

### R12. Supprimer une envie prise et pas encore achetée prévient

Si je supprime une envie que mon âme sœur avait prise sans l'avoir achetée, elle reçoit « Ton âme sœur a retiré un cadeau que tu comptais offrir ». Achetée, ou pas prise, l'envie disparaît sans notification.

- Dans le code : `Wish.delete` (suppression douce) et `DeleteWishUseCase`, qui supprime le claim dans la même unité de travail (`WishClaimRepository.deleteOfWish`) ; `WishWithdrawnEvent` porte `claimedByPartner` seulement pour un claim pas encore acheté, notification `WISH_WITHDRAWN`. Écran : « Supprimer » demande « Supprimer « … » ? » ; supprimée depuis sa page, l'envie renvoie vers « Mes envies ».
- Source : décision 0060, choix proposé par Claude et retenu avec le « go ». Validée par : Thomas De Sousa, 2026-12-02 (« go »).

## Mes idées

### R13. Mes idées de cadeaux restent secrètes

Je garde dans « Mes idées » des idées de cadeaux pour mon âme sœur. Elle ne les voit jamais : ni dans une liste, ni dans une fiche, ni par une notification.

- Dans le code : `GiftIdeaRepository` (`findOwnById`, `findAllOwn`, filtrées par `coupleId` et `ownerId`), `GiftIdeaPreconditionService.loadOwnGiftIdea` (`GIFT_IDEA_NOT_FOUND`), `ListMyGiftIdeasUseCase`, `GetGiftIdeaUseCase` ; `GiftIdea` n'enregistre aucun événement (décision 0067). Côté PWA, le port `GiftIdeasGateway` (`ApiGiftIdeasGateway`), `ListMyGiftIdeasUseCase` et `GetGiftIdeaUseCase` de `packages/couple/client-business-logic/src/wishlist/` ; l'idée de l'autre revient `NOT_FOUND` comme une idée inconnue. Écran : vue « Mes idées » de l'onglet « Wishlist », `/wishlist?view=IDEAS` (`GiftIdeasGridView`, « Rien d'ici n'apparaît chez ton âme sœur. »), page d'une idée `/wishlist/ideas/:giftIdeaId` (`loadGiftIdea`, `presentGiftIdeaPage`, `GiftIdeaDetailView`, « Une idée à toi, jamais montrée à ton âme sœur. ») ; une idée inconnue ou de l'autre renvoie vers « Mes idées », et sa photo passe par `/api/gift-ideas/:giftIdeaId/photo` (404 pour l'autre, `isCouplePhotoRequest` du service worker). Les idées ne sont lues que par la session de leur auteur.
- Source : [décision 0066](../../decisions/wishlist/0066-idees-de-cadeaux.md). Validée par : Thomas De Sousa, 2026-12-04 (« go »).

### R14. Une idée a la fiche d'une envie, sans étiquette

Une idée a un titre obligatoire ; photo, prix, taille, pointure, couleur, lien (avec « Remplir ») et note sont facultatifs, avec les mêmes bornes qu'une envie (R2, R3). Ses cœurs disent à quel point elle me plaît : « Coup de cœur », « Beaucoup », « Un peu ».

- Dans le code : `createGiftIdeaDetails` (objets valeur de `Wish`), `GiftIdeaDetailsSchema` du contrat, `CreateGiftIdeaUseCase`, `EditGiftIdeaUseCase`, `SetGiftIdeaPhotoUseCase`, `SetGiftIdeaPhotoFromLinkUseCase`, `RemoveGiftIdeaPhotoUseCase`, `GetGiftIdeaPhotoFileUseCase`. Côté PWA, `createGiftIdeaFormSchema(t)` est le formulaire d'une envie sans étiquette (mêmes bornes, prix tapé en euros, « Très envie » par défaut), `toGiftIdeaFormInput` le remplit pour une modification, les use cases du même nom passent par `GiftIdeasGateway` et `GiftIdeaPhotosGateway` (photo envoyée comme celle d'une envie, champ `WISH_PHOTO_FORM_FIELD`) ; « Remplir » reste `PreviewWishLinkUseCase`. Écran : feuille « Nouvelle idée » ou « Modifier l'idée », la feuille d'une envie sans étiquettes (`WishSheetView` avec `SHEET_KEYS.GIFT_IDEA`, `GiftIdeaSheetContainer`, `useCardSheet`), niveau « Elle me plaît… », bouton « Ajouter à mes idées » ; mêmes étapes de photo, « Idée enregistrée, photo introuvable » ou « Idée enregistrée sans sa photo » si la photo est refusée ; cartes en cœurs sans étiquette dans « Mes idées ».
- Source : décision 0066. Validée par : Thomas De Sousa, 2026-12-04 (« go »).

### R15. « Je vais l'offrir » la met dans « À offrir »

Sur une idée, « Je vais l'offrir » la fait passer dans « À offrir », sous « Mes idées », après les envies que j'ai prises (« Dans sa liste »). Elle compte dans le reste à acheter et le total, et je coche « Acheté » comme pour une envie. « Je ne vais plus l'offrir » la rend à l'état d'idée et retire « Acheté ».

- Dans le code : `GiftIdea.plan`, `unplan` et `markPurchased`, `GiftIdeaStatusValidator.ensurePlanned` (`GIFT_IDEA_STATUS_INVALID`), `PlanGiftIdeaUseCase`, `UnplanGiftIdeaUseCase`, `MarkGiftIdeaPurchasedUseCase`. Côté PWA, les use cases du même nom ; `presentGiftsSummary(claims, giftIdeas)` compte une idée prévue pas « Achetée » dans le reste à acheter et son prix dans le total, une idée prévue « Achetée » dans « Acheté », et laisse de côté une idée pas prévue. Écran : « Je vais l'offrir » ou « Je ne vais plus l'offrir » sur la page d'une idée (`GiftIdeaActions`), badge « Tu vas l'offrir » sur sa carte et sa photo ; « À offrir » montre « Dans sa liste » puis « Mes idées » (`GiftsView`, `GiftsSection`, chacune absente sans cadeau), la case « Acheté » d'une idée par `wishlistGiftIdeaPurchaseMarkAction` ; la PWA lit mes idées sur chaque vue pour compter « À offrir · N » (`presentGiftsSummary(claims, giftIdeas)`).
- Source : décision 0066. Validée par : Thomas De Sousa, 2026-12-04 (« go »).

### R16. Seul l'auteur touche à son idée

Je modifie, supprime ou fais passer dans « À offrir » mes idées seulement. Une idée n'est jamais reliée toute seule à une envie de mon âme sœur.

- Dans le code : `GiftIdeaPreconditionService.loadOwnGiftIdea` avant chaque modification, `DeleteGiftIdeaUseCase` ; aucune relation entre `wishlist_gift_idea` et les envies. Côté PWA, `EditGiftIdeaUseCase` et `DeleteGiftIdeaUseCase`, sans `coupleId` ni auteur : l'API répond pour le partenaire connecté. Écran : « Modifier » et « Supprimer » sur la page de mon idée, « Supprimer « … » ? » demandé une fois de plus, puis retour vers « Mes idées ».
- Source : décision 0066. Validée par : Thomas De Sousa, 2026-12-04 (« go »).

## Cas et exceptions

| Situation | Ce qui s'applique |
|---|---|
| Modifier, mettre de côté, remettre ou supprimer l'envie de l'autre | Refusé, `403` `WISH_RESERVED_TO_OWNER` (R5) |
| Prendre sa propre envie | Refusé, `403` `WISH_CLAIM_OWN_WISH` (R7), qu'elle soit prise ou non par l'autre |
| Prendre une envie mise de côté | Refusé, `409` `WISH_CLAIM_WISH_SET_ASIDE` (R9) |
| Deux « Je m'en occupe » de la même envie, même au même instant | Le second refusé, `409` `WISH_CLAIM_ALREADY_TAKEN` |
| Mettre de côté une envie déjà mise de côté, remettre une envie disponible | Refusé, `409` `WISH_STATUS_INVALID` |
| Lire qui a pris mon envie | Impossible : rien ne le dit, ni réponse ni notification (R7) ; « Je ne m'en occupe plus » ou « Acheté » sur mon envie répondent `404` `WISH_CLAIM_NOT_FOUND`, comme sans claim |
| Lire, modifier, supprimer ou faire passer dans « À offrir » l'idée de l'autre | Refusé, `404` `GIFT_IDEA_NOT_FOUND`, comme une idée inconnue (R13, R16) |
| « Je vais l'offrir » sur une idée prévue, « Je ne vais plus l'offrir » sur une idée qui ne l'est pas, « Acheté » sur une idée pas prévue | Refusé, `409` `GIFT_IDEA_STATUS_INVALID` (R15) |
| Deux modifications de la même idée au même instant | La seconde refusée, `409` `GIFT_IDEA_VERSION_CONFLICT`, ou `GIFT_IDEA_STATUS_INVALID` si elle lit l'idée déjà changée |
| Lire ou retirer la photo d'une idée qui n'en a pas | `404` `GIFT_IDEA_PHOTO_NOT_FOUND` (R14) ; une photo trop lourde ou qui n'en est pas une est refusée comme celle d'une envie (`WISH_PHOTO_TOO_LARGE`, `WISH_PHOTO_INVALID`) |
| Envie d'un autre couple, inconnue ou supprimée | Refusée, `404` `WISH_NOT_FOUND` |
| Toute action sans couple formé | Refusée, `404` `WISH_COUPLE_NOT_PAIRED` |
| Titre vide ou trop long, prix négatif, fractionnaire ou trop grand, taille, pointure ou couleur trop longue, lien qui n'est pas une adresse `http(s)`, note trop longue | Refusé, `422` (`WISH_TITLE_INVALID`, `WISH_PRICE_INVALID`, `WISH_DETAIL_INVALID`, `WISH_LINK_INVALID`, `WISH_NOTE_INVALID`, ou la validation du contrat) (R2) |
| Étiquette d'un autre couple ou supprimée | Refusée, `404` `WISH_LABEL_NOT_FOUND` (R6) |
| Une étiquette de plus que `WISH_LABEL_MAX_COUNT` | Refusée, `409` `WISH_LABEL_LIMIT_REACHED` (R6) |
| Deux modifications de la même envie, du même claim ou de la même étiquette au même instant | La seconde refusée, `409` `WISH_VERSION_CONFLICT`, `WISH_CLAIM_VERSION_CONFLICT` ou `WISH_LABEL_VERSION_CONFLICT` |
| Supprimer une envie prise et achetée, ou pas prise | Aucune notification (R12) |
| Une photo qui n'est ni JPEG, ni PNG, ni WebP, ni HEIC, ou un envoi sans photo | Refusée, `422` `WISH_PHOTO_INVALID` (R2) |
| Une photo plus lourde que `INSTANT_PHOTO_MAX_BYTES`, envoyée ou téléchargée | Refusée, `422` `WISH_PHOTO_TOO_LARGE`, avec `max` (R2) |
| Lire ou retirer la photo d'une envie qui n'en a pas | `404` `WISH_PHOTO_NOT_FOUND` (R2) |
| Donner une photo à l'envie de l'autre, ou lui faire télécharger une image | Refusé, `403` `WISH_RESERVED_TO_OWNER`, sans lire l'adresse (R5) |
| « Remplir » ou l'image trouvée sur une adresse qui n'est pas `http(s)`, ou qui mène au réseau local, à la VM, au tailnet ou au réseau du compose, même après une redirection | Refusé, `422` `WISH_LINK_FORBIDDEN` ; une adresse qui n'est pas `http(s)` est déjà refusée par le contrat (R3) |
| « Remplir » ou l'image trouvée sur une page qui ne répond pas, trop lente, en erreur, qui n'est pas du HTML, ou plus de cinq redirections | Refusé, `422` `WISH_LINK_UNREADABLE` (R3) |
| L'image trouvée ne peut pas devenir la photo d'une fiche enregistrée | La fiche reste enregistrée sans photo, la réponse `422` dit pourquoi (R3) |
| Une page sans titre, image ni prix lisibles, ou un prix dans une autre monnaie que l'euro | « Remplir » répond `200` avec `null` pour ce qui manque (R3) |

## Voir aussi

- [Glossaire des envies](glossary.md)
