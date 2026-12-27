# Courses

Cette page décrit comment le contexte `groceries` est construit : ses couches, ses use cases, ses deux maisons et ses routes. À lire avant de modifier `packages/couple/server-business-logic/src/groceries/` ou le module `groceries` de l'API.

## Rôle et limites

`groceries` porte les courses de l'onglet Listes ([décision 0077](../../decisions/0077-onglet-listes-courses-par-rayon.md)) : une liste par maison, « Chez moi » et « Chez mon âme sœur », que les deux partenaires voient et changent ([décisions 0086](../../decisions/groceries/0086-une-liste-par-maison.md) et [0087](../../decisions/groceries/0087-modele-des-deux-maisons.md)), faites des rayons et des produits communs au couple, chacun « il manque » ou « on l'a » dans chaque liste. Le modèle et le direct sont fixés par la [décision 0078](../../decisions/groceries/0078-modele-des-courses.md). Le contexte reçoit le `coupleId` par un port étroit ([décision 0041](../../decisions/0041-couple-de-la-requete.md)). Ses gestes sur la maison de l'autre, les rayons et les produits vont dans l'outbox `grocery_event`, que le relais de `messaging` regroupe en une notification ([décision 0081](../../decisions/messaging/0081-modele-des-notifications-communes.md)) ; un geste dans sa propre maison n'y écrit rien. « Nos listes », comme « Noël », restent des notes du contexte `notes`.

Construit aujourd'hui : le serveur (domaine, application, [tables](tables.md), adaptateurs Prisma, contrat HTTP, treize routes et le [signal en direct](live.md)), le client de la PWA et l'écran (voir « Côté PWA » plus bas, [décision 0079](../../decisions/frontend/0079-ecran-des-courses.md)). Vient ensuite la release.

## Comment c'est construit

| Élément | Rôle | Chemin |
|---|---|---|
| `GroceryAisle`, `GroceryProduct` | Agrégats (voir [les agrégats](aggregate.md)) | `domain/models/` |
| `GroceryList` | La maison d'un partenaire (`homeOf(partnerId)`, `isHomeOf(userId)`) ; `GroceryList.of(kind, context)` fait de `MINE` celle de qui appelle et de `PARTNER` celle de l'autre ; `listedIn` donne la maison où un produit neuf manque tout de suite, ou aucune (R1, R6) | `domain/value-objects/grocery-list.vo.ts` |
| `GroceryAisleName`, `GroceryProductName`, `normalizeGroceryName` | Noms coupés de 1 à 40 signes (`GROCERY_*_NAME_INVALID`) ; le nom réduit d'un produit (R6, R8) | `domain/value-objects/` |
| `GroceriesExecutionContext`, `GroceryMissingProduct`, `GroceryMissingCounts` | L'`ExecutionContext` et l'autre partenaire (`partnerId`) ; une ligne « il manque » (produit, qui, quand) ; les deux nombres de l'onglet, `mine` puis `partner` (R2) | `domain/models/grocery-missing-product.ts` |
| `GroceryChange`, `changeOfList`, `changeOfEveryList` | Ce que dit le signal en direct après un geste : la liste touchée, ou toutes (R10) | `domain/models/grocery-change.ts` |
| Événements | `groceries.grocery-product.created` (`title`, `missingAtHome`), `.edited`, `.deleted`, `.marked-missing` et `.unmarked-missing` (`title`, seulement dans la maison de l'autre), `groceries.grocery-aisle.created`, `.renamed`, `.deleted` (`title`) et `groceries.grocery-aisles.reordered` (sans donnée, son agrégat est le couple) ; `groceryAislesReorderedEventOf` | `domain/events/`, `domain/models/grocery-aisles-order.ts` |
| `STARTER_GROCERY_AISLES` | Les dix rayons et leurs produits de départ, le tableau de R9 ; ici comme `STARTER_OUTING_LABELS`, car le shared kernel ne porte pas de données | `domain/models/starter-grocery-aisles.ts` |
| `GroceriesException` | Exception du contexte, codes de `GroceriesExceptionCodeEnum` | `domain/exceptions/`, `packages/couple/contract/src/groceries/exceptions/exception-codes.ts` |
| `GroceryAisleRepository` | Port : `save`, `saveAll` (départ, sans événement), `delete`, `reorder` (une requête, avec l'événement de l'ordre), `findById`, `findAll` (ordre du magasin) ; chaque écriture avec ses événements dans `grocery_event` | `domain/ports/grocery-aisle.repository.ts` |
| `GroceryProductRepository` | Port : `save`, `saveAll`, `delete`, `findById`, `findByNormalizedName`, `findAll`, `count`, `countInAisle` | `domain/ports/grocery-product.repository.ts` |
| `GroceryMissingProductRepository` | Port : `mark` (idempotent), `unmark`, chacun avec les événements à écrire seulement si une ligne change, `removeAllOf` (un produit supprimé), `findByList`, `countMissing` | `domain/ports/grocery-missing-product.repository.ts` |
| `GroceryLiveNotifier` | Port : `notify(changes)`, appelé après chaque écriture validée, ne lève jamais | `domain/ports/grocery-live-notifier.ts` |
| `GroceryAislePreconditionService`, `GroceryProductPreconditionService`, `StarterGroceryAislesService` | Le rayon ou le produit du couple (`*_NOT_FOUND`), la place après le dernier rayon et la borne de 30, un rayon vide (`GROCERY_AISLE_NOT_EMPTY` et `productCount`), un ordre complet (`GROCERY_AISLE_ORDER_INVALID`), la borne de 500 produits, un nom réduit libre (`GROCERY_PRODUCT_NAME_TAKEN` et `productId`) ; le jeu de départ d'un couple sans rayon | `domain/services/` |
| `GroceriesCoupleGuardService` | Construit le `GroceriesExecutionContext` par `PairedCoupleProvider.findPairedCoupleOf`, sinon `GROCERY_COUPLE_NOT_PAIRED` | `application/services/` |
| Douze use cases | `GetGroceryList`, `GetGroceryListSummary`, `MarkGroceryProductMissing`, `UnmarkGroceryProductMissing`, `CreateGroceryProduct` (produit et ligne « il manque » dans une transaction), `EditGroceryProduct`, `DeleteGroceryProduct` (lignes puis produit dans une transaction), `CreateGroceryAisle`, `RenameGroceryAisle`, `ReorderGroceryAisles`, `DeleteGroceryAisle`, `CreateStarterGroceryAisles` | `application/use-cases/` |
| `toGroceryListView`, `toGroceryListSummaryViews`, `toGroceryAisleView`, `toGroceryProductView` | Vues : une liste par rayon, produits par ordre alphabétique (`localeCompare` français, sans tenir compte des accents), nombres à acheter (R3) ; les deux cartes ; un rayon ; un produit | `application/mappers/` |
| Adaptateurs Prisma, `PairedCouplePrismaProvider`, `GroceryLiveStreams` | Voir [les tables](tables.md) et [le signal en direct](live.md) | `apps/couple/api/src/modules/groceries/secondary/` |

## Les deux maisons

R1 tient à la construction : aucune route ne nomme un partenaire. Le garde lit le couple et l'autre partenaire en une requête ; `GroceryList.of(MINE, context)` donne la maison de qui appelle, `GroceryList.of(PARTNER, context)` celle de l'autre, et l'adaptateur filtre `partner_id` sur elle à chaque lecture et écriture. Mon « Chez mon âme sœur » est le « Chez moi » de l'autre : nous lisons et marquons les mêmes lignes. Un geste dans ma propre maison n'écrit aucun événement (R13 des notifications), un geste dans celle de l'autre en écrit un. `groceries-homes.e2e-spec.ts` le prouve de bout en bout.

## Routes

Toutes sous le garde de session et `GroceriesCoupleGuard` (`ApiRouterEnum.GROCERY_*`).

| Route | Réponse |
|---|---|
| `GET /grocery-lists` | 200, `{ items: [{ kind, missingCount }] }`, mon « Chez moi » (`MINE`) puis « Chez mon âme sœur » (`PARTNER`) |
| `GET /grocery-lists/:kind` | 200, la liste par rayon (`GroceryListResponseSchema`) |
| `GET /grocery-lists/:kind/live` | flux `text/event-stream` ([le signal en direct](live.md)) |
| `PUT`, `DELETE /grocery-lists/:kind/missing/:productId` | 204, idempotents ; produit inconnu ou d'un autre couple 404 |
| `POST /grocery-products` | 201, le produit ; nom pris 409, rayon introuvable 404, borne 409 |
| `PUT /grocery-products/:productId` | 200, le produit renommé ou déplacé |
| `DELETE /grocery-products/:productId` | 204, sorti des deux maisons |
| `POST /grocery-aisles` | 201, le rayon, en dernier ; borne 409 |
| `POST /grocery-aisles/starter` | 200, les rayons du couple, idempotent (R9) |
| `PUT /grocery-aisles/order` | 200, les rayons dans le nouvel ordre ; ordre incomplet 422 |
| `PUT /grocery-aisles/:aisleId` | 200, le rayon renommé |
| `DELETE /grocery-aisles/:aisleId` | 204 ; rayon avec des produits 409 et `productCount` |

Les statuts viennent de `apps/couple/api/src/groceries-exception-statuses.ts` : comme pour les étiquettes des dates, une borne, un nom pris et un rayon occupé répondent 409, une saisie hors règle 422.

## Côté PWA

Le client suit celui des dates ([le front de la PWA](../frontend/index.md)) : la logique sans framework dans `packages/couple/client-business-logic/src/groceries/`, les gateways dans `packages/couple/client-infrastructure/src/shared/groceries/`.

| Élément | Rôle |
|---|---|
| `GroceryListsGateway`, `GroceryProductsGateway`, `GroceryAislesGateway` | Ports des treize routes, au nom du partenaire connecté ; leurs adaptateurs `Api*Gateway` et `createGroceriesModule` rendent douze use cases |
| `GroceryRefusal`, `createCoupleRefusalHttpConfig` | Un `ApiRefusal`, l'`ApiError` qui garde le `context` du refus : `takenGroceryProductIdOf` (nom pris, R6), `remainingGroceryProductCountOf` (rayon occupé, R8) |
| `GroceryLiveGateway`, `WatchGroceryListUseCase`, `parseGroceryLiveEvent` | Le signal en direct : le port et son use case ici, l'adaptateur `EventSource` dans le web, qui lit chaque message par `parseGroceryLiveEvent` (R10) |
| `presentGroceryList`, `GroceryListFilterEnum` | La liste par rayon, ses nombres recomptés, « Tout » ou « À acheter » (R3) |
| `GroceryAisleFolds`, `isGroceryAisleFolded`, `toggleGroceryAisleFold` | Les rayons repliés, gardés sur le téléphone (R4) |
| `normalizeGroceryName`, `suggestGroceryProducts` | Les produits proposés en tapant et « Nouveau produit » (R6) |
| `groceryHighlightOf`, `groceryPartnerPresenceOf` | « Toi, à l'instant » et « Ton âme sœur est là » (R10) |
| `presentGroceryAisles`, `moveGroceryAisle` | L'écran « Rayons » : nombre de produits, puces, ordre entier à envoyer (R7, R8) |
| `createGroceryProductFormSchema`, `createNewGroceryProductFormSchema`, `createGroceryAisleFormSchema` | Formulaires d'un produit (nom, rayon, « Il manque ») et d'un rayon |

L'écran est le module web `apps/couple/web/src/modules/groceries/` ([décision 0079](../../decisions/frontend/0079-ecran-des-courses.md)) :

| Élément | Rôle |
|---|---|
| `/lists`, `/lists/groceries/:kind`, `/lists/groceries/:kind/aisles` | Les deux cartes en haut de l'onglet Listes, une liste (`MINE` ou `PARTNER`), « Rayons » ouvert depuis elle ; pages serveur qui lisent par `loadGroceryLists`, `loadGroceryList` (rayons de départ demandés pour un couple sans rayon, `readListWithStarter`) |
| `/api/grocery-lists/:kind/live` | Route handler qui relaie le flux SSE de l'API avec le cookie de session, sans tampon, fermé avec le téléphone (`relayGroceryLive`) ; réseau seul dans le service worker |
| `EventSourceGroceryLiveGateway`, `useGroceryLive`, `presentGroceryLiveChange` | Le flux dans le navigateur ; chaque changement et chaque reconnexion relisent la liste par une server action, sans recharger la page ; le téléphone apprend son identifiant par le signal de son propre geste, puis surligne trois secondes ce que l'autre a changé |
| `useGroceryList`, `applyGroceryToggles` | La liste tenue par l'écran, les coches optimistes au-dessus des relectures jusqu'à leur réponse |
| `LocalStorageGroceryAisleFoldsStore`, `useGroceryAisleFolds` | Les rayons repliés, une carte par liste dans `localStorage`, en mémoire si le stockage refuse |
| `GrocerySheetContainer`, `useNewGroceryProduct` | La feuille d'ajout : propositions en tapant, « Il manque » sans fermer, « Nouveau produit » et un rayon créé sur place, un nom pris qui propose le produit existant |
| `GroceryAislesContainer`, `useAisleDrag` | « Rayons » : glisser un rayon par sa poignée (événements pointer, flèches du clavier), feuilles d'un produit et d'un rayon |
