# Dates

Cette page décrit comment le contexte `outings` est construit : ses couches, ses use cases, la façon dont il garde secrets « Mes dates » et ses routes. À lire avant de modifier `packages/couple/server-business-logic/src/outings/`.

## Rôle et limites

`outings` porte nos idées de sorties à deux, les « dates » ([décision 0068](../../decisions/outings/0068-dates-du-couple.md)) : la liste commune « Nos dates », les dates privés « Mes dates », leurs étiquettes communes et les souvenirs de « On l'a fait », avec deux agrégats ([décision 0069](../../decisions/outings/0069-modele-des-dates.md)). Le contexte reçoit le `coupleId` par un port étroit ([décision 0041](../../decisions/0041-couple-de-la-requete.md)) ; il n'envoie aucune notification : son outbox `outing_event` n'est lue par aucun relais.

Construit aujourd'hui (serveur, lot A) : domaine et application, tables `outing`, `outing_memory`, `outing_label` et `outing_event` (voir [les tables](tables.md)), adaptateurs Prisma, contrat HTTP et seize routes de l'API. Viennent ensuite le lot serveur B (recherche de lieux par Photon, « Remplir », photos des dates et des souvenirs, position), le client, l'écran et la release.

## Comment c'est construit

| Élément | Rôle | Chemin |
|---|---|---|
| `Outing`, `OutingMemory`, `OutingLabel` | Agrégats et entité enfant (voir [les agrégats](aggregate.md)) | `domain/models/` |
| `OutingName`, `OutingAddress`, `OutingFixedPrice`, `OutingLink`, `toOptionalOutingText`, `createOutingDetails` | Validation des détails saisis (R3 à R5) : nom de 1 à `OUTING_NAME_MAX_LENGTH`, adresse d'au plus `OUTING_ADDRESS_MAX_LENGTH` avec son pays facultatif (code ISO en majuscules), prix fixe en centimes de 0 à `OUTING_FIXED_PRICE_MAX_CENTS`, cuisine refusée hors de l'étiquette Restaurant (`OUTING_CUISINE_NOT_ALLOWED`), lien `http(s)`, note | `domain/value-objects/` |
| `OutingArea`, `resolveOutingArea` | La zone « Où » (R10), calculée à chaque écriture de l'adresse : 75001 à 75020 et 75116 donnent l'arrondissement, 77, 78, 91 à 95 « Autour de Paris », un autre code postal « France », un pays connu autre que la France « Monde », pas de code postal pas de zone | `domain/value-objects/outing-area.vo.ts`, `domain/services/outing-area.resolver.ts` |
| `createOutingMemoryInput` | Le jour d'un souvenir (aujourd'hui à Paris par défaut, sinon un jour du calendrier) et son mot (R12) | `domain/value-objects/outing-memory-input.ts` |
| `OutingVisibilityEnum`, `OutingStatusEnum`, `OutingPriceRangeEnum`, `OutingLabelKindEnum`, `OutingAreaKindEnum`, `LabelColorEnum` | Partagés avec la PWA | `packages/couple/shared-kernel/src/enums/` |
| `OutingsException` | Exception du contexte, codes de `OutingsExceptionCodeEnum` | `domain/exceptions/`, `packages/couple/contract/src/outings/exceptions/exception-codes.ts` |
| `OutingRepository` | Port : `save`, `findVisibleById`, `findVisibleByStatus` (à faire, la plus récente d'abord ; faits, le souvenir le plus récent d'abord), `countVisibleWithLabel` ; chaque lecture filtre `SHARED` ou l'auteur qui lit (R1) | `domain/ports/outing.repository.ts` |
| `OutingLabelRepository` | Port : `save`, `saveAll` (les étiquettes de départ), `findById`, `findAll`, `countLive` | `domain/ports/outing-label.repository.ts` |
| `OutingPreconditionService`, `OutingLabelPreconditionService`, `StarterOutingLabelsService` | Le date que voit le lecteur (`OUTING_NOT_FOUND`) ; l'étiquette du couple (`OUTING_LABEL_NOT_FOUND`), la place pour une de plus, l'étiquette portée par des dates que voit le lecteur (`OUTING_LABEL_IN_USE` et leur nombre, R8) ; les étiquettes de départ d'un couple qui n'en a aucune | `domain/services/` |
| `OutingAccessValidator` | Auteur seul pour rendre privé (`OUTING_RESERVED_TO_OWNER`, R2), statut attendu (`OUTING_STATUS_INVALID`, R12 à R14) | `domain/services/outing-access.validator.ts` |
| `OutingsCoupleGuardService` | Construit l'`ExecutionContext`, sinon `OUTING_COUPLE_NOT_PAIRED` | `application/services/` |
| Seize use cases | `ListPlannedOutings`, `ListOutingMemories`, `GetOuting`, `CreateOuting`, `EditOuting`, `DeleteOuting`, `ShareOuting`, `MakeOutingPrivate`, `MarkOutingDone`, `RevisitOuting`, `EditOutingMemory`, `ListOutingLabels`, `CreateOutingLabel`, `EditOutingLabel`, `DeleteOutingLabel`, `CreateStarterOutingLabels` | `application/use-cases/` |
| `toOutingView`, `toOutingLabelView` | Vues : un date, le même pour les deux partenaires, avec `isOwner`, `area` et ses souvenirs ; une étiquette avec son `kind` | `application/mappers/` |
| `OutingPrismaRepository`, `OutingLabelPrismaRepository`, `PairedCouplePrismaProvider` | Adaptateurs Prisma | `apps/couple/api/src/modules/outings/secondary/` |

Les chemins sans préfixe partent de `packages/couple/server-business-logic/src/outings/`.

## Le secret de « Mes dates »

Un date privé n'existe que pour son auteur (R1). Le filtre est dans chaque requête de `OutingPrismaRepository` (`visibility = 'SHARED'` ou `owner_id` égal au lecteur), comptes compris, jamais appliqué en mémoire après lecture. L'autre partenaire reçoit `404` `OUTING_NOT_FOUND` sur chaque route d'un date privé, comme pour un date inconnu ; aucune liste ne le montre, et le nombre que donne le refus de supprimer une étiquette ne le compte pas (voir l'écart [outings 001](../../gaps/outings.md)). « On l'a fait » rend le date commun (R13) et un date fait ne redevient pas privé.

## Les étiquettes de départ

Restaurant (rose, type `RESTAURANT`), Bar (prune), Expo (ardoise), Voyage (menthe) et Balade (sauge) : `STARTER_OUTING_LABELS` du domaine. La migration `20261207100000_outings_outings` les écrit pour chaque couple déjà formé, au nom de son premier partenaire, sans ligne d'outbox. La décision 0069 prévoyait une réaction à `CouplePairedEvent` pour les couples formés ensuite : aucun mécanisme ne livre aujourd'hui l'événement d'un contexte à un autre (le relais de `messaging` ne lit pas `pairing_event` et ne sert que les notifications). À sa place, `POST /outing-labels/starter` (`CreateStarterOutingLabelsUseCase`) crée l'ensemble pour un couple qui n'a aucune étiquette et rend les étiquettes du couple dans tous les cas ; l'écran l'appellera quand la liste est vide. Une seule étiquette Restaurant vivante par couple (index unique partiel) : deux appels au même instant n'en créent qu'un ensemble.

## Endpoints

Toutes les routes demandent une session puis un couple formé : le garde `OutingsCoupleGuard` pose l'`ExecutionContext`. Sans session `401`, sans couple formé `404` `OUTING_COUPLE_NOT_PAIRED`. Un date suit `OutingResponseSchema` : `outingId`, `ownerId`, `isOwner`, `name`, `labelId`, `address`, `countryCode`, `area` (`{ kind, district }` ou `null`), `priceRange`, `fixedPriceCents`, `cuisine`, `link`, `note`, `visibility`, `status`, `memories` (`outingMemoryId`, `day`, `note`, le plus récent d'abord), `updatedAt`. Les listes sont des `{ items }` entiers, sans pagination.

| Route | Clé de `ApiRouterEnum` | Succès | Refus |
|---|---|---|---|
| `GET /outings` | `OUTING_LIST` | `200`, les dates à faire que voit le lecteur, communs et les siens privés, le plus récent d'abord | aucun propre |
| `GET /outing-memories` | `OUTING_MEMORY_LIST` | `200`, « Souvenirs » : les dates faits, le souvenir le plus récent d'abord | aucun propre |
| `POST /outings`, corps `CreateOutingRequestSchema` | `OUTING_CREATE` | `201` | `404` `OUTING_LABEL_NOT_FOUND` ; `422` détail invalide, `OUTING_CUISINE_NOT_ALLOWED` |
| `GET /outings/:outingId` | `OUTING_GET` | `200` | `404` `OUTING_NOT_FOUND` |
| `PATCH /outings/:outingId`, corps `EditOutingRequestSchema` | `OUTING_EDIT` | `200`, la zone recalculée | `404` ; `409` `OUTING_VERSION_CONFLICT` ; `422` |
| `DELETE /outings/:outingId` | `OUTING_DELETE` | `204` | `404` |
| `POST /outings/:outingId/share` | `OUTING_SHARE` | `200` | `404` |
| `POST /outings/:outingId/make-private` | `OUTING_MAKE_PRIVATE` | `200` | `403` `OUTING_RESERVED_TO_OWNER` ; `404` ; `409` `OUTING_STATUS_INVALID` (date fait) |
| `POST /outings/:outingId/done`, corps `{ day, note }` | `OUTING_MARK_DONE` | `200`, le date fait et commun avec son nouveau souvenir | `404` ; `409` `OUTING_STATUS_INVALID`, `OUTING_VERSION_CONFLICT` ; `422` `OUTING_MEMORY_DAY_INVALID`, `OUTING_MEMORY_NOTE_INVALID` |
| `POST /outings/:outingId/revisit` | `OUTING_REVISIT` | `200` | `404` ; `409` `OUTING_STATUS_INVALID` |
| `PATCH /outings/:outingId/memories/:outingMemoryId`, corps `{ day, note }` | `OUTING_MEMORY_EDIT` | `200` | `404` `OUTING_NOT_FOUND`, `OUTING_MEMORY_NOT_FOUND` ; `422` |
| `GET /outing-labels`, `POST /outing-labels`, `PATCH /outing-labels/:outingLabelId` | `OUTING_LABEL_LIST`, `_CREATE`, `_EDIT` | `200`, `201`, `200` | `404` `OUTING_LABEL_NOT_FOUND` ; `409` `OUTING_LABEL_LIMIT_REACHED`, `OUTING_LABEL_VERSION_CONFLICT` ; `422` |
| `POST /outing-labels/starter` | `OUTING_LABEL_STARTER_CREATE` | `200`, les étiquettes du couple, les cinq de départ créées s'il n'en avait aucune | `409` `OUTING_LABEL_VERSION_CONFLICT` (deux appels au même instant) |
| `DELETE /outing-labels/:outingLabelId` | `OUTING_LABEL_DELETE` | `204` | `404` ; `409` `OUTING_LABEL_UNDELETABLE` (Restaurant), `OUTING_LABEL_IN_USE` avec `context.outingCount` |

## Voir aussi

- [Agrégats](aggregate.md), [tables](tables.md)
- [Règles des dates](../../business-rules/outings/rules.md), [glossaire des dates](../../business-rules/outings/glossary.md)
- [Décisions 0068](../../decisions/outings/0068-dates-du-couple.md) et [0069](../../decisions/outings/0069-modele-des-dates.md)
