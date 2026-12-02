# Wishlist

Les envies du couple depuis la PWA (decisions 0060, 0061) : lire « Mes envies » et « Ses envies », ouvrir, creer, modifier, mettre de cote, remettre, supprimer une envie ; donner, remplacer, lire ou retirer sa photo ; « Remplir » depuis un lien ; « Je m'en occupe », « Je ne m'en occupe plus », « Achete » et « A offrir » ; lister, creer, modifier et supprimer les etiquettes d'envies.

## A lire avant de commencer

Glossaire :
@../../../../../docs/couple/business-rules/wishlist/glossary.md

Regles metier :
@../../../../../docs/couple/business-rules/wishlist/rules.md

Architecture front :
@../../../../../docs/couple/architecture/frontend/index.md

## Consignes de code

- Quatre ports, groupes comme les use cases de l'API, chacun pour le partenaire connecte (decision 0036) : aucune methode ne prend de `coupleId` ni de `userId`. `WishesGateway` (`listMine`, `listPartner`, `get`, `create`, `edit`, `delete`, `setAside`, `restore`), `WishPhotosGateway` (`upload`, `setFromLink`, `remove`, `getFile`, `previewLink`), `WishClaimsGateway` (`listMine`, `claim`, `unclaim`, `markPurchased`), `WishLabelsGateway` (`list`, `create`, `edit`, `delete`).
- Un use case par action, au nom du use case serveur : `ListMyWishesUseCase`, `ListPartnerWishesUseCase`, `GetWishUseCase`, `CreateWishUseCase(form)`, `EditWishUseCase(wishId, form)`, `DeleteWishUseCase`, `SetWishAsideUseCase`, `RestoreWishUseCase` ; `SetWishPhotoUseCase(wishId, photo)`, `SetWishPhotoFromLinkUseCase(wishId, imageUrl)`, `RemoveWishPhotoUseCase`, `GetWishPhotoFileUseCase`, `PreviewWishLinkUseCase(url)` ; `ListMyWishClaimsUseCase`, `ClaimWishUseCase`, `UnclaimWishUseCase`, `MarkWishClaimPurchasedUseCase(wishId, purchased)` ; `ListWishLabelsUseCase`, `CreateWishLabelUseCase`, `EditWishLabelUseCase`, `DeleteWishLabelUseCase`.
- `createWishFormSchema(t)` suit R2, R4, R6 comme le contrat : titre coupe de 1 a `WISH_TITLE_MAX_LENGTH` ; `price` tape en euros (« 12 », « 12,5 », « 1 299,99 € ») devient des centimes par `toWishPriceCents`, au plus `WISH_PRICE_MAX_CENTS` ; taille, pointure, couleur coupees d'au plus `WISH_DETAIL_MAX_LENGTH`, note d'au plus `WISH_NOTE_MAX_LENGTH` ; lien `http(s)` verifie par `WebAddressSchema` du contrat ; un champ facultatif vide devient `null` ; `desireLevel` « Tres envie » (`MEDIUM`) par defaut ; `labelId` ou `null`. Cles `form.title.errors.{required,tooLong}`, `form.price.errors.{invalid,tooHigh}`, `form.{size,shoeSize,color,note}.errors.tooLong`, `form.link.errors.{invalid,tooLong}`, `form.desireLevel.errors.required` (decision 0031). `toWishDetailsRequest` (interne) envoie `price` en `priceCents`, a la creation comme a chaque modification (R5) ; `toWishFormInput(wish)` remet une envie dans le formulaire pour la modifier.
- `createWishLabelFormSchema(t)` : nom coupe de 1 a `WISH_LABEL_NAME_MAX_LENGTH`, couleur de `LabelColorEnum`, cles `form.labelName.errors.{required,tooLong}`, `form.labelColor.errors.required`. `WishLabelForm` a la forme de la requete du contrat.
- Une photo a envoyer est un `WishPhotoUpload` (`bytes`, `contentType`, `fileName`), construit par l'app web depuis son `File` ; les octets lus reviennent en `WishPhotoFile` (`contentType` de `InstantPhotoContentTypeEnum`, les formats d'une photo instantanee, decision 0061). Jamais de `File`, `Blob` ni `FormData` ici (`core-frontend.md` regle 25).
- « Remplir » (R3) : `PreviewWishLinkUseCase` ne garde rien ; l'image trouvee devient la photo par `SetWishPhotoFromLinkUseCase`, seulement apres l'enregistrement de la fiche. Un refus (`WISH_LINK_FORBIDDEN`, `WISH_LINK_UNREADABLE`, `WISH_PHOTO_INVALID`, `WISH_PHOTO_TOO_LARGE`, tous `VALIDATION_ERROR`) laisse la fiche enregistree sans photo.
- Secret de « Je m'en occupe » (R7) : le client ne sait d'un claim que `claimedByMe` de « Ses envies » et les claims de « A offrir » ; il n'en deduit jamais rien d'autre.
- Presentation, fonctions pures : `wishHeartCount(desireLevel)` (3, 2 ou 1 coeur, R4), `formatWishPrice(priceCents, locale)` (euros, sans centimes pour un compte rond), `toWishPriceText(priceCents)` (le prix reecrit dans le formulaire), `filterWishesByLabel(wishes, labelId | null)` (R6, `null` garde tout, l'ordre de R4 est garde), `presentGiftsSummary(claims)` -> `{ toBuyCount, boughtCount, totalLeftCents }` (R8) : reste a acheter = pas « Achete » et pas mis de cote (R10, « ne l'achete pas ») ; un cadeau sans prix compte dans `toBuyCount` sans rien ajouter au total ; `boughtCount` compte tout « Achete », meme mis de cote apres.

## Tests

- Fakes du sous-chemin `testing` : `FakeWishesGateway`, `FakeWishPhotosGateway`, `FakeWishClaimsGateway`, `FakeWishLabelsGateway` (`A_WISH_LABEL`, `A_WISH_LABEL_LIST`), chacun avec son journal `calls` et `givenRefusal(error)` qui vaut pour tous les appels. Donnees : `wishlist-fixtures.ts` (`A_WISH`, `A_PARTNER_WISH`, `A_WISH_LIST`, `A_PARTNER_WISH_LIST`, `A_WISH_CLAIM`, `A_WISH_CLAIM_LIST`, `A_WISH_LINK_PREVIEW`, `A_WISH_PHOTO_UPLOAD`, `A_WISH_PHOTO_FILE`).
- Un prix affiche en francais separe les milliers par une espace fine insecable (` `) et le symbole par une espace insecable (` `).
