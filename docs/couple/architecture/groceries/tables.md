# Tables des courses

Cette page décrit les trois tables PostgreSQL du contexte `groceries` : leurs colonnes, leurs index et leurs contraintes. À lire avant de modifier `packages/couple/prisma/prisma/models/groceries-*.prisma` ou les adaptateurs Prisma des courses.

Les tables naissent avec la migration `20261209100000_groceries_groceries` (`packages/couple/prisma/prisma/migrations/`), écrite à la main, sur des tables vides : les index s'y créent sans `CONCURRENTLY`. La même migration écrit les rayons et produits de départ (`STARTER_GROCERY_AISLES`, R9) de chaque couple déjà formé (`pairing_status = 'PAIRED'`, non supprimé), au nom de son premier partenaire, avec leurs noms réduits ; elle saute un couple qui a déjà un rayon et n'écrit aucune ligne « il manque » ([décision 0078](../../decisions/groceries/0078-modele-des-courses.md)). Elle tirait ces identifiants par `gen_random_uuid()` (UUID v4), que `GroceryAisleId` et `GroceryProductId` refusent à la lecture ([décision 0024](../../decisions/0024-determinisme-horloge-et-identifiants.md)) : la migration `20261209200000_groceries_uuid_v7` réécrit tout identifiant qui n'est pas un v7 ; les clés étrangères suivent par `ON UPDATE CASCADE`. L'outbox `grocery_event` naît vide avec la migration `20261210130000_groceries_grocery_event` ([décision 0081](../../decisions/messaging/0081-modele-des-notifications-communes.md)) : aucun geste passé n'est jamais dit. Aucune n'a de `deleted_at` : rayons et produits se suppriment pour de bon, pour que la clé étrangère `RESTRICT` et l'unicité du nom réduit vivent dans la base (écart voulu à la règle 13 de `core-backend.md`). Les dates techniques sont des `TIMESTAMP(3)` sans fuseau, écrites en UTC par Prisma.

## `grocery_aisle`

L'agrégat `GroceryAisle` (modèle `GroceryAisle`, fichier `groceries-grocery-aisle.prisma`).

| Colonne | Type | Rôle |
|---|---|---|
| `id` | `UUID`, clé primaire | Identifiant du rayon, généré par le domaine (`GroceryAisleId.generate()`, UUID v7) |
| `couple_id` | `UUID` | Couple du rayon (`core.md` règle 27) |
| `owner_id` | `UUID` | Partenaire qui l'a créé ; les deux le renomment, le rangent et le suppriment (R8) |
| `name` | `VARCHAR(40)` | Nom, `GROCERY_AISLE_NAME_MAX_LENGTH` (R8) |
| `position` | `INTEGER` | Place dans l'ordre du magasin, à partir de 0 ; écrite à la création (après le dernier) et par l'ordre des rayons, jamais par un renommage (R8) |
| `version` | `INTEGER` | Verrou optimiste : 1 à la création, incrémenté par le repository au renommage |
| `created_at`, `updated_at` | `TIMESTAMP(3)` | `EntityMetadata` du domaine ; `created_at` départage deux rayons à la même place |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `grocery_aisle_pkey` | `id` | Clé primaire |
| `grocery_aisle_couple_id_position_idx` | `couple_id`, `position` | Les rayons d'un couple dans l'ordre du magasin |

## `grocery_product`

L'agrégat `GroceryProduct` (modèle `GroceryProduct`, fichier `groceries-grocery-product.prisma`).

| Colonne | Type | Rôle |
|---|---|---|
| `id` | `UUID`, clé primaire | Identifiant du produit, généré par le domaine (`GroceryProductId.generate()`) |
| `couple_id` | `UUID` | Couple du produit |
| `owner_id` | `UUID` | Partenaire qui l'a créé ; les deux le renomment, le déplacent et le suppriment (R7) |
| `name` | `VARCHAR(40)` | Nom affiché, `GROCERY_PRODUCT_NAME_MAX_LENGTH` (R6) |
| `normalized_name` | `VARCHAR(80)` | Nom réduit (`normalizeGroceryName` : sans majuscules ni accents, espaces réduits) ; plus large que le nom, car une minuscule peut allonger une lettre |
| `aisle_id` | `UUID`, clé étrangère vers `grocery_aisle(id)` (`ON DELETE RESTRICT`) | Le rayon, obligatoire (R6) ; un rayon qui a des produits ne se supprime pas (R8) |
| `version` | `INTEGER` | Verrou optimiste |
| `created_at`, `updated_at` | `TIMESTAMP(3)` | `EntityMetadata` du domaine |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `grocery_product_pkey` | `id` | Clé primaire |
| `grocery_product_couple_id_normalized_name_key` | `couple_id`, `normalized_name`, unique | Deux produits du couple n'ont pas le même nom réduit (R6) ; violée, elle répond `GROCERY_PRODUCT_NAME_TAKEN` |
| `grocery_product_couple_id_aisle_id_idx` | `couple_id`, `aisle_id` | Les produits d'un rayon, comptés avant de le supprimer (R8), et la clé étrangère |
| `grocery_product_aisle_id_fkey` | `aisle_id` | `RESTRICT` : à l'écriture d'un produit, un rayon parti répond `GROCERY_AISLE_NOT_FOUND` ; à la suppression d'un rayon, un produit arrivé entre-temps répond `GROCERY_AISLE_NOT_EMPTY` |

## `grocery_missing_product`

« Il manque » (modèle `GroceryMissingProduct`, fichier `groceries-grocery-missing-product.prisma`) : une ligne par produit à acheter dans une liste ; « on l'a » est l'absence de ligne (R2). Ni version ni suppression douce : marquer écrit la ligne si elle manque, « on l'a » la retire, le dernier geste l'emporte.

| Colonne | Type | Rôle |
|---|---|---|
| `id` | `UUID`, clé primaire | Identifiant technique (`@default(uuid(7))` de Prisma) ; la ligne se trouve par sa clé unique |
| `couple_id` | `UUID` | Couple de la ligne |
| `list_kind` | `VARCHAR(20)` | `HOME` ou `MINE` (`GroceryListKindEnum`, R1) ; une valeur inconnue répond `GROCERY_MISSING_PRODUCT_DATA_CORRUPTED` |
| `partner_id` | `UUID`, nullable | Le partenaire d'une ligne `MINE`, `NULL` pour `HOME` ; chaque lecture et écriture de `MINE` filtre le partenaire qui appelle (R1) |
| `product_id` | `UUID`, clé étrangère vers `grocery_product(id)` (`ON DELETE CASCADE`) | Le produit qui manque ; le use case retire aussi les lignes avant le produit, dans la même transaction (R7) |
| `marked_by` | `UUID` | Qui l'a marqué (R10) |
| `marked_at` | `TIMESTAMP(3)` | Quand |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `grocery_missing_product_pkey` | `id` | Clé primaire |
| `grocery_missing_product_key` | `couple_id`, `list_kind`, `partner_id`, `product_id`, `UNIQUE NULLS NOT DISTINCT` | Une ligne par couple, liste, partenaire et produit. Sans `NULLS NOT DISTINCT`, deux lignes `HOME` (partenaire `NULL`) ne se heurteraient jamais : c'est la seule façon, sans valeur sentinelle, de garder « il manque » idempotent dans « Chez nous ». Écrite à la main ; le modèle la déclare `@@unique(..., map:)` pour que `prisma migrate diff` ne la supprime pas. Sert aussi la lecture d'une liste |
| `grocery_missing_product_partner_check` | `list_kind`, `partner_id` | `HOME` sans partenaire, `MINE` avec ; écrit à la main |
| `grocery_missing_product_couple_id_product_id_idx` | `couple_id`, `product_id` | Les lignes d'un produit supprimé, et la clé étrangère |
| `grocery_missing_product_product_id_fkey` | `product_id` | À l'écriture d'une ligne, un produit parti répond `GROCERY_PRODUCT_NOT_FOUND` |

## `grocery_event`

L'outbox du contexte (modèle `GroceryEvent`, fichier `groceries-event.prisma`, [décision 0021](../../decisions/0021-outbox-postgresql-relais-dans-l-api.md)), de même forme que `outing_event`, écrite par `appendGroceryEvents` (`grocery-event-prisma.writer.ts`) dans la transaction du produit, du rayon, de l'ordre des rayons ou de la ligne « il manque » ([décision 0081](../../decisions/messaging/0081-modele-des-notifications-communes.md)). Le relais de `messaging` la lit et regroupe ses gestes (R16 des notifications). Événements : `groceries.grocery-product.created` (`title`, `missingAtHome`), `.edited`, `.deleted`, `.marked-missing` et `.unmarked-missing` (`title`, « Chez nous » seulement), `groceries.grocery-aisle.created`, `.renamed`, `.deleted` (`title`) et `groceries.grocery-aisles.reordered` (sans donnée, son agrégat est le couple). Une marque ou un retrait qui ne change aucune ligne n'écrit rien ; un « Chez moi » n'écrit jamais rien (R1). Le jeu de départ n'écrit rien. Pas de clé étrangère : un produit ou un rayon s'efface pour de bon, ses événements lui survivent.

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `grocery_event_pkey` | `id` | L'`eventId` |
| `grocery_event_aggregate_id_version_key` | `aggregate_id`, `version`, unique | Version suivant la dernière de l'agrégat, lue dans la transaction ; deux écritures du même agrégat au même moment, la seconde refusée en `GROCERY_PRODUCT_VERSION_CONFLICT` ou `GROCERY_AISLE_VERSION_CONFLICT` |
| `grocery_event_published_occurred_at_idx` | `published`, `occurred_at` | La lecture du relais |
