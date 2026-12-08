# Dates

Cette page décrit comment le contexte `outings` est construit : ses couches, ses use cases, la façon dont il garde secrets « Mes dates » et ses routes. À lire avant de modifier `packages/couple/server-business-logic/src/outings/`.

## Rôle et limites

`outings` porte nos idées de sorties à deux, les « dates » ([décision 0068](../../decisions/outings/0068-dates-du-couple.md)) : la liste commune « Nos dates », les dates privés « Mes dates », leurs étiquettes communes et les souvenirs de « On l'a fait », avec deux agrégats ([décision 0069](../../decisions/outings/0069-modele-des-dates.md)). Le contexte reçoit le `coupleId` par un port étroit ([décision 0041](../../decisions/0041-couple-de-la-requete.md)) ; il n'envoie aucune notification : son outbox `outing_event` n'est lue par aucun relais.

Construit aujourd'hui (serveur, lots A et B) : domaine et application, tables `outing`, `outing_memory`, `outing_label` et `outing_event` (voir [les tables](tables.md)), adaptateurs Prisma, contrat HTTP et vingt-cinq routes de l'API ; le lot B ajoute la recherche de lieux par Photon (R9), « Remplir » (R6), les photos des dates et des souvenirs et la position d'un lieu trouvé. Le lot 2, côté serveur ([décision 0071](../../decisions/outings/0071-carte-des-dates.md)), cherche la position d'un date tapé à la main à son enregistrement (R15) et ajoute la commande d'exploitation `locate-outings` pour les dates d'avant. Côté PWA, le client des deux lots (ports, use cases, formulaires, recherche et filtres sur le téléphone, lieux trouvés, « Remplir » et photos, voir [le front de la PWA](../frontend/index.md)). Viennent ensuite l'écran et la release.

## Comment c'est construit

| Élément | Rôle | Chemin |
|---|---|---|
| `Outing`, `OutingMemory`, `OutingLabel` | Agrégats et entité enfant (voir [les agrégats](aggregate.md)) | `domain/models/` |
| `OutingName`, `OutingAddress`, `OutingFixedPrice`, `OutingLink`, `toOptionalOutingText`, `createOutingDetails` | Validation des détails saisis (R3 à R5) : nom de 1 à `OUTING_NAME_MAX_LENGTH`, adresse d'au plus `OUTING_ADDRESS_MAX_LENGTH` avec son pays facultatif (code ISO en majuscules), prix fixe en centimes de 0 à `OUTING_FIXED_PRICE_MAX_CENTS`, cuisine refusée hors de l'étiquette Restaurant (`OUTING_CUISINE_NOT_ALLOWED`), lien `http(s)`, note | `domain/value-objects/` |
| `OutingPosition`, `isLatitude`, `isLongitude` | La position d'un lieu trouvé : latitude et longitude ensemble, dans leurs bornes (`OUTING_POSITION_INVALID`, décision 0069) | `domain/value-objects/outing-position.vo.ts`, `coordinates.ts` |
| `OutingPhoto`, `OutingPhotoId`, `OutingPhotoContent` | La photo d'un date ou d'un souvenir : identifiant neuf à chaque photo, formats et poids d'une photo instantanée lus sur les octets (`OUTING_PHOTO_INVALID`, `OUTING_PHOTO_TOO_LARGE`), clé `<coupleId>/outing-photos/<photoId>` | `domain/value-objects/outing-photo*.ts` |
| `PlaceSuggestion`, `toPlaceSuggestions` | Un lieu trouvé (R9) et le tri de ce que le formulaire accepte | `domain/value-objects/place-suggestion.ts` |
| `OutingLinkPreview`, `toOutingLinkPreview` | Ce que « Remplir » a lu (R6) et le tri de ce que le formulaire accepte | `domain/value-objects/outing-link-preview.ts` |
| `OutingArea`, `resolveOutingArea` | La zone « Où » (R10), calculée à chaque écriture de l'adresse : 75001 à 75020 et 75116 donnent l'arrondissement, 77, 78, 91 à 95 « Autour de Paris », un autre code postal « France », un pays connu autre que la France « Monde », pas de code postal pas de zone | `domain/value-objects/outing-area.vo.ts`, `domain/services/outing-area.resolver.ts` |
| `createOutingMemoryInput` | Le jour d'un souvenir (aujourd'hui à Paris par défaut, sinon un jour du calendrier) et son mot (R12) | `domain/value-objects/outing-memory-input.ts` |
| `OutingVisibilityEnum`, `OutingStatusEnum`, `OutingPriceRangeEnum`, `OutingLabelKindEnum`, `OutingAreaKindEnum`, `LabelColorEnum` | Partagés avec la PWA | `packages/couple/shared-kernel/src/enums/` |
| `OutingsException` | Exception du contexte, codes de `OutingsExceptionCodeEnum` | `domain/exceptions/`, `packages/couple/contract/src/outings/exceptions/exception-codes.ts` |
| `OutingRepository` | Port : `save`, `findVisibleById`, `findVisibleByStatus` (à faire, la plus récente d'abord ; faits, le souvenir le plus récent d'abord), `countVisibleWithLabel` ; chaque lecture filtre `SHARED` ou l'auteur qui lit (R1) | `domain/ports/outing.repository.ts` |
| `OutingLabelRepository` | Port : `save`, `saveAll` (les étiquettes de départ), `findById`, `findAll`, `countLive` | `domain/ports/outing-label.repository.ts` |
| `PlaceSearch` | Port : `search(query)`, les lieux d'OpenStreetMap (R9) ; `locate(address)`, la position et le pays du premier résultat pour une adresse, nommé ou non, ou `null` (R15) ; `OUTING_PLACE_SEARCH_UNAVAILABLE` en panne | `domain/ports/place-search.ts`, `domain/value-objects/place-location.ts` |
| `OutingPositionLookupService` | Avant l'enregistrement d'un date créé ou modifié qui a une adresse sans position, un appel à `PlaceSearch.locate`, hors de toute transaction ; rend `OutingLocationOutcomeEnum` (`LOCATED`, `NOT_FOUND`, `FAILED`, `NOT_NEEDED`). Un échec de Photon est journalisé en `warn` avec le seul `outingId` et n'empêche pas l'enregistrement ; une autre erreur remonte (R15) | `application/services/outing-position-lookup.service.ts`, `domain/enums/` |
| `keptOutingPlace`, `locatedOutingDetails` | À la modification, la même adresse garde sa position ; une nouvelle adresse renvoyée avec l'ancienne position la perd, avec l'ancien pays, pour la redemander. La position trouvée, et le pays trouvé si le date n'en a pas, la zone recalculée (R10, R15) | `domain/services/outing-place.resolver.ts` |
| `UnlocatedOutingRepository`, `PlaceSearchPacer`, `UnlocatedOutingsService`, `LocateOutingsUseCase` | Commande `locate-outings` (décision 0071) : les dates vivants de tous les couples qui ont une adresse sans position (seule lecture du contexte sans `coupleId`, fournie par la commande seule), cherchés un à la fois avec une pause entre deux appels (seule exception à la règle 9 de `core.md`), chaque position enregistrée par `OutingRepository.save` sous le couple du date ; rend les nombres trouvés, non trouvés, en échec. Idempotente | `domain/ports/`, `application/services/unlocated-outings.service.ts`, `application/use-cases/locate-outings.use-case.ts` |
| `OutingLinkReader` | Port : `preview(url)` (« Remplir », R6) et `readImage(url)` (l'image gardée) ; `OUTING_LINK_FORBIDDEN`, `OUTING_LINK_UNREADABLE` | `domain/ports/outing-link-reader.ts` |
| `OutingPhotoFileService` | Range, lit et supprime les fichiers des photos par le port `FileStorage` (décision 0027) ; un fichier manquant répond `OUTING_DATA_CORRUPTED` | `domain/services/outing-photo-file.service.ts` |
| `OutingPreconditionService`, `OutingLabelPreconditionService`, `StarterOutingLabelsService` | Le date que voit le lecteur (`OUTING_NOT_FOUND`) ; l'étiquette du couple (`OUTING_LABEL_NOT_FOUND`), la place pour une de plus, l'étiquette portée par des dates que voit le lecteur (`OUTING_LABEL_IN_USE` et leur nombre, R8) ; les étiquettes de départ d'un couple qui n'en a aucune | `domain/services/` |
| `OutingAccessValidator` | Auteur seul pour rendre privé (`OUTING_RESERVED_TO_OWNER`, R2), statut attendu (`OUTING_STATUS_INVALID`, R12 à R14) | `domain/services/outing-access.validator.ts` |
| `OutingsCoupleGuardService` | Construit l'`ExecutionContext`, sinon `OUTING_COUPLE_NOT_PAIRED` | `application/services/` |
| Vingt-six use cases | `LocateOutings` (commande, sans route), `ListPlannedOutings`, `ListOutingMemories`, `GetOuting`, `CreateOuting`, `EditOuting`, `DeleteOuting` (supprime aussi les fichiers des photos), `ShareOuting`, `MakeOutingPrivate`, `MarkOutingDone`, `RevisitOuting`, `EditOutingMemory`, `SetOutingPhoto`, `RemoveOutingPhoto`, `GetOutingPhotoFile`, `SetOutingPhotoFromLink`, `SetOutingMemoryPhoto`, `RemoveOutingMemoryPhoto`, `GetOutingMemoryPhotoFile`, `PreviewOutingLink`, `SearchPlaces`, `ListOutingLabels`, `CreateOutingLabel`, `EditOutingLabel`, `DeleteOutingLabel`, `CreateStarterOutingLabels` | `application/use-cases/` |
| `toOutingView`, `toOutingLabelView`, `toOutingPhotoFileView`, `toPlaceSuggestionViews`, `toOutingLinkPreviewView` | Vues : un date, le même pour les deux partenaires, avec `isOwner`, `area`, sa position, son `photoId` et ses souvenirs ; une étiquette avec son `kind` ; les octets d'une photo ; les lieux trouvés ; ce que « Remplir » a lu | `application/mappers/` |
| `OutingPrismaRepository`, `OutingLabelPrismaRepository`, `PairedCouplePrismaProvider` | Adaptateurs Prisma ; les colonnes d'une photo par `toOutingPhoto` et `toOutingPhotoColumns` | `apps/couple/api/src/modules/outings/secondary/` |
| `PhotonPlaceSearch`, `photonPlaceSearchProvider` | Adaptateur `fetch` de `PlaceSearch` : `GET <PLACE_SEARCH_PHOTON_URL>/api/?q&limit&lang=fr&lat&lon` (`photonSearchUrl`, `photon-request.ts`), le `User-Agent` de la configuration, un seul délai ; le GeoJSON lu par `placesOf`, un lieu sans nom écarté ; `locate` demande `limit=1` et lit le premier résultat par `locationOf` ; ne journalise que le statut ou le type d'erreur | `apps/couple/api/src/modules/outings/secondary/providers/` |
| `FetchOutingLinkReader`, `fetchOutingLinkReaderProvider` | Adaptateur de `OutingLinkReader` sur la lecture gardée commune avec les envies (`GuardedFetch`, `PublicAddressGuard` de `apps/couple/api/src/web-reading/`, refus `OUTING_LINK_FAILURES`, voir [la lecture d'un lien](../wishlist/link-reading.md)) ; page lue par `readOutingLinkPage` (lieu schema.org par `pagePlace`, Open Graph, `<title>`) | idem |

Les chemins sans préfixe partent de `packages/couple/server-business-logic/src/outings/`.

## La position d'un date tapé à la main

`CreateOutingUseCase` et `EditOutingUseCase` appellent `OutingPositionLookupService.locate` après le domaine et avant `OutingRepository.save` : l'appel à Photon a lieu hors de la transaction de l'enregistrement, une fois par enregistrement. Aucun appel quand le date a déjà une position ou n'a pas d'adresse, ni quand une modification garde l'adresse d'un date qui a une position. Photon en panne, trop lent (`PLACE_SEARCH_TIMEOUT_MS`) ou sans résultat laisse le date sans position et la route répond comme d'habitude (`201`, `200`). Le serveur ne reçoit jamais la position d'un partenaire (R17).

La commande `locate-outings` (`apps/couple/api/src/commands/locate-outings/`) cherche une fois les dates d'avant : `LocateOutingsCommandModule` importe `OutingsSecondaryModule` et seul fournit `LOCATE_OUTINGS_PROVIDERS` (`outings-location-use-cases.ts` : `UnlocatedOutingPrismaRepository`, `TimerPlaceSearchPacer` qui attend `PHOTON_PAUSE_MS` = 1 100 ms, `OutingPositionLookupService`, `LocateOutingsUseCase`) ; `AppModule` ne l'importe pas. Elle affiche `Outings located: <n> found, <n> not found, <n> failed`, codes de sortie `0`, `64` (un argument), `1` (panne). Usage : [runbook](../../infrastructure/runbooks/outings/outing-positions.md).

## Le secret de « Mes dates »

Un date privé n'existe que pour son auteur (R1). Le filtre est dans chaque requête de `OutingPrismaRepository` (`visibility = 'SHARED'` ou `owner_id` égal au lecteur), comptes compris, jamais appliqué en mémoire après lecture. L'autre partenaire reçoit `404` `OUTING_NOT_FOUND` sur chaque route d'un date privé, comme pour un date inconnu ; aucune liste ne le montre, et le nombre que donne le refus de supprimer une étiquette ne le compte pas (voir l'écart [outings 001](../../gaps/outings.md)). « On l'a fait » rend le date commun (R13) et un date fait ne redevient pas privé. Les routes des photos chargent d'abord le date par `loadVisibleOuting` : la photo d'un date privé de l'autre, ou de l'un de ses souvenirs (un date refait puis rendu privé, R14), répond `404` à la lecture comme au changement, et « Remplir » ne lit aucune adresse pour un date que le lecteur ne voit pas.

## Les étiquettes de départ

Restaurant (rose, type `RESTAURANT`), Bar (prune), Expo (ardoise), Voyage (menthe) et Balade (sauge) : `STARTER_OUTING_LABELS` du domaine. La migration `20261207100000_outings_outings` les écrit pour chaque couple déjà formé, au nom de son premier partenaire, sans ligne d'outbox. La décision 0069 prévoyait une réaction à `CouplePairedEvent` pour les couples formés ensuite : aucun mécanisme ne livre aujourd'hui l'événement d'un contexte à un autre (le relais de `messaging` ne lit pas `pairing_event` et ne sert que les notifications). À sa place, `POST /outing-labels/starter` (`CreateStarterOutingLabelsUseCase`) crée l'ensemble pour un couple qui n'a aucune étiquette et rend les étiquettes du couple dans tous les cas ; l'écran l'appellera quand la liste est vide. Une seule étiquette Restaurant vivante par couple (index unique partiel) : deux appels au même instant n'en créent qu'un ensemble.

## Endpoints

Toutes les routes demandent une session puis un couple formé : le garde `OutingsCoupleGuard` pose l'`ExecutionContext`. Sans session `401`, sans couple formé `404` `OUTING_COUPLE_NOT_PAIRED`. Un date suit `OutingResponseSchema` : `outingId`, `ownerId`, `isOwner`, `name`, `labelId`, `address`, `countryCode`, `area` (`{ kind, district }` ou `null`), `priceRange`, `fixedPriceCents`, `cuisine`, `link`, `note`, `latitude`, `longitude`, `photoId`, `visibility`, `status`, `memories` (`outingMemoryId`, `day`, `note`, `photoId`, le plus récent d'abord), `updatedAt`. Une photo se lit par sa route, avec le type rangé ; la clé du stockage ne sort jamais de l'API. Les listes sont des `{ items }` entiers, sans pagination.

| Route | Clé de `ApiRouterEnum` | Succès | Refus |
|---|---|---|---|
| `GET /outings` | `OUTING_LIST` | `200`, les dates à faire que voit le lecteur, communs et les siens privés, le plus récent d'abord | aucun propre |
| `GET /outing-memories` | `OUTING_MEMORY_LIST` | `200`, « Souvenirs » : les dates faits, le souvenir le plus récent d'abord | aucun propre |
| `POST /outings`, corps `CreateOutingRequestSchema` | `OUTING_CREATE` | `201`, avec la position trouvée pour une adresse sans position (R15) | `404` `OUTING_LABEL_NOT_FOUND` ; `422` détail invalide, `OUTING_CUISINE_NOT_ALLOWED`, `OUTING_POSITION_INVALID` |
| `GET /outings/:outingId` | `OUTING_GET` | `200` | `404` `OUTING_NOT_FOUND` |
| `PATCH /outings/:outingId`, corps `EditOutingRequestSchema` | `OUTING_EDIT` | `200`, la zone recalculée, la position gardée ou recherchée (R15) | `404` ; `409` `OUTING_VERSION_CONFLICT` ; `422` |
| `DELETE /outings/:outingId` | `OUTING_DELETE` | `204` | `404` |
| `POST /outings/:outingId/share` | `OUTING_SHARE` | `200` | `404` |
| `POST /outings/:outingId/make-private` | `OUTING_MAKE_PRIVATE` | `200` | `403` `OUTING_RESERVED_TO_OWNER` ; `404` ; `409` `OUTING_STATUS_INVALID` (date fait) |
| `POST /outings/:outingId/done`, corps `{ day, note }` | `OUTING_MARK_DONE` | `200`, le date fait et commun avec son nouveau souvenir | `404` ; `409` `OUTING_STATUS_INVALID`, `OUTING_VERSION_CONFLICT` ; `422` `OUTING_MEMORY_DAY_INVALID`, `OUTING_MEMORY_NOTE_INVALID` |
| `POST /outings/:outingId/revisit` | `OUTING_REVISIT` | `200` | `404` ; `409` `OUTING_STATUS_INVALID` |
| `PATCH /outings/:outingId/memories/:outingMemoryId`, corps `{ day, note }` | `OUTING_MEMORY_EDIT` | `200` | `404` `OUTING_NOT_FOUND`, `OUTING_MEMORY_NOT_FOUND` ; `422` |
| `PUT /outings/:outingId/photo`, `multipart/form-data`, champ `OUTING_PHOTO_FORM_FIELD` | `OUTING_PHOTO_UPLOAD` | `200`, le date et son nouveau `photoId` | `404` ; `422` `OUTING_PHOTO_INVALID`, `OUTING_PHOTO_TOO_LARGE` (arrêtée par multer à `INSTANT_PHOTO_MAX_BYTES`) |
| `GET /outings/:outingId/photo` | `OUTING_PHOTO_FILE_GET` | `200`, les octets et leur type | `404` `OUTING_NOT_FOUND` (date privé de l'autre compris), `OUTING_PHOTO_NOT_FOUND` |
| `DELETE /outings/:outingId/photo` | `OUTING_PHOTO_REMOVE` | `204`, le fichier supprimé | `404` `OUTING_NOT_FOUND`, `OUTING_PHOTO_NOT_FOUND` |
| `PUT /outings/:outingId/photo/from-link`, corps `{ imageUrl }` | `OUTING_PHOTO_FROM_LINK` | `200`, l'image de « Remplir » rangée comme photo | `404` ; `422` `OUTING_LINK_FORBIDDEN`, `OUTING_LINK_UNREADABLE`, `OUTING_PHOTO_INVALID`, `OUTING_PHOTO_TOO_LARGE` |
| `PUT`, `GET`, `DELETE /outings/:outingId/memories/:outingMemoryId/photo` | `OUTING_MEMORY_PHOTO_UPLOAD`, `_FILE_GET`, `_REMOVE` | `200`, `200`, `204`, comme la photo du date | `404` `OUTING_NOT_FOUND`, `OUTING_MEMORY_NOT_FOUND`, `OUTING_PHOTO_NOT_FOUND` ; `422` |
| `POST /outing-link-previews`, corps `{ url }` | `OUTING_LINK_PREVIEW` | `200`, `{ name, imageUrl, address, countryCode, priceRange }`, rien d'enregistré | `422` adresse non `http(s)`, `OUTING_LINK_FORBIDDEN`, `OUTING_LINK_UNREADABLE` |
| `GET /outing-places?query=` | `OUTING_PLACE_SEARCH` | `200`, `{ items }` : `name`, `address`, `postcode`, `city`, `countryCode`, `latitude`, `longitude`, `kind` | `422` texte hors de `OUTING_PLACE_QUERY_MIN_LENGTH` à `OUTING_PLACE_QUERY_MAX_LENGTH` ; `503` `OUTING_PLACE_SEARCH_UNAVAILABLE` |
| `GET /outing-labels`, `POST /outing-labels`, `PATCH /outing-labels/:outingLabelId` | `OUTING_LABEL_LIST`, `_CREATE`, `_EDIT` | `200`, `201`, `200` | `404` `OUTING_LABEL_NOT_FOUND` ; `409` `OUTING_LABEL_LIMIT_REACHED`, `OUTING_LABEL_VERSION_CONFLICT` ; `422` |
| `POST /outing-labels/starter` | `OUTING_LABEL_STARTER_CREATE` | `200`, les étiquettes du couple, les cinq de départ créées s'il n'en avait aucune | `409` `OUTING_LABEL_VERSION_CONFLICT` (deux appels au même instant) |
| `DELETE /outing-labels/:outingLabelId` | `OUTING_LABEL_DELETE` | `204` | `404` ; `409` `OUTING_LABEL_UNDELETABLE` (Restaurant), `OUTING_LABEL_IN_USE` avec `context.outingCount` |

## Voir aussi

- [Agrégats](aggregate.md), [tables](tables.md)
- [Règles des dates](../../business-rules/outings/rules.md), [glossaire des dates](../../business-rules/outings/glossary.md)
- [Décisions 0068](../../decisions/outings/0068-dates-du-couple.md), [0069](../../decisions/outings/0069-modele-des-dates.md) et [0071](../../decisions/outings/0071-carte-des-dates.md)
- [Runbook des positions](../../infrastructure/runbooks/outings/outing-positions.md)
