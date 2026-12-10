# Tables des dates

Cette page décrit les quatre tables PostgreSQL du contexte `outings` : leurs colonnes, leurs index et leurs contraintes. À lire avant de modifier `packages/couple/prisma/prisma/models/outings-*.prisma` ou les adaptateurs Prisma de `OutingRepository` et `OutingLabelRepository`.

Les tables naissent avec la migration `20261207100000_outings_outings` ; `20261208100000_outings_photos` ajoute les colonnes de photo de `outing` et `outing_memory`, `20261208110000_outings_position` la position de `outing`, toutes nullables (`packages/couple/prisma/prisma/migrations/`), écrite à la main, sur des tables vides : les index s'y créent sans `CONCURRENTLY`. La même migration écrit les cinq étiquettes de départ de chaque couple déjà formé (`pairing_status = 'PAIRED'`, non supprimé), au nom de son premier partenaire, à une milliseconde d'écart pour garder leur ordre, sans ligne d'outbox ; elle saute un couple qui a déjà une étiquette ([décision 0069](../../decisions/outings/0069-modele-des-dates.md)). Les dates techniques sont des `TIMESTAMP(3)` sans fuseau, écrites en UTC par Prisma.

## `outing`

L'agrégat `Outing` (modèle `Outing`, fichier `outings-outing.prisma`). Chaque lecture filtre `visibility = 'SHARED'` ou `owner_id` du lecteur (R1).

| Colonne | Type | Rôle |
|---|---|---|
| `id` | `UUID`, clé primaire | Identifiant du date, généré par le domaine (`OutingId.generate()`, UUID v7) |
| `couple_id` | `UUID` | Couple du date (`core.md` règle 27) |
| `owner_id` | `UUID` | Auteur du date, seul à le rendre privé (R2) |
| `name` | `VARCHAR(120)` | Nom, `OUTING_NAME_MAX_LENGTH` (R3) |
| `label_id` | `UUID`, clé étrangère vers `outing_label(id)` (`ON DELETE RESTRICT`) | L'étiquette, obligatoire (R3) ; une étiquette n'est jamais effacée (suppression douce) |
| `address` | `VARCHAR(300)`, nullable | Adresse, `OUTING_ADDRESS_MAX_LENGTH` (R3) |
| `country_code` | `VARCHAR(2)`, nullable | Code ISO du pays d'un lieu trouvé, en majuscules ; `null` pour une adresse tapée (France supposée, R10) |
| `area_kind` | `VARCHAR(20)`, nullable | `PARIS_DISTRICT`, `AROUND_PARIS`, `FRANCE` ou `WORLD` (`OutingAreaKindEnum`), calculé à chaque écriture de l'adresse (R10) ; une valeur inconnue répond `OUTING_DATA_CORRUPTED` |
| `area_district` | `SMALLINT`, nullable | L'arrondissement, de 1 à 20, avec `PARIS_DISTRICT` |
| `price_range` | `VARCHAR(20)`, nullable | `LOW`, `MEDIUM` ou `HIGH` (`OutingPriceRangeEnum`, R4) |
| `fixed_price_cents` | `INTEGER`, nullable | Prix fixe par personne en centimes d'euro, de 0 à `OUTING_FIXED_PRICE_MAX_CENTS` (R4) |
| `cuisine` | `VARCHAR(40)`, nullable | Cuisine d'un restaurant, `OUTING_CUISINE_MAX_LENGTH` (R5) |
| `link` | `VARCHAR(2000)`, nullable | Adresse `http(s)`, `OUTING_LINK_MAX_LENGTH` |
| `note` | `VARCHAR(2000)`, nullable | Note, `OUTING_NOTE_MAX_LENGTH` |
| `latitude`, `longitude` | `DOUBLE PRECISION`, nullable | La position d'un lieu trouvé, en degrés, les deux ou aucune (`OutingPosition`, décision 0069) |
| `photo_id` | `UUID`, nullable | La photo du date, son fichier sous `<couple_id>/outing-photos/<photo_id>` du stockage ; neuf à chaque photo |
| `photo_content_type` | `VARCHAR(20)`, nullable | Le type de la photo (`InstantPhotoContentTypeEnum`), lu sur ses octets ; avec `photo_id` ou sans les deux, sinon `OUTING_DATA_CORRUPTED` |
| `visibility` | `VARCHAR(20)` | `SHARED` ou `PRIVATE` (`OutingVisibilityEnum`, R1) |
| `status` | `VARCHAR(20)` | `PLANNED` ou `DONE` (`OutingStatusEnum`, R12, R14) |
| `version` | `INTEGER` | Verrou optimiste : 1 à la création, incrémenté par le repository |
| `created_at`, `updated_at` | `TIMESTAMP(3)` | `EntityMetadata` du domaine ; `created_at` ordonne les dates à faire, le plus récent d'abord |
| `deleted_at` | `TIMESTAMP(3)`, nullable | Suppression douce : le modèle figure dans `SOFT_DELETABLE_MODELS` |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `outing_pkey` | `id` | Clé primaire |
| `outing_couple_id_status_created_at_idx` | `couple_id`, `status`, `created_at` | Les dates à faire et « Souvenirs » ; `couple_id` en tête |
| `outing_couple_id_label_id_idx` | `couple_id`, `label_id` | Les dates d'une étiquette, comptés avant de la supprimer (R8) |
| `outing_label_id_fkey` | `label_id` vers `outing_label(id)` | L'étiquette existe |

## `outing_memory`

Les souvenirs (entité `OutingMemory`, modèle `OutingMemory`, fichier `outings-outing-memory.prisma`), réécrits entiers à chaque enregistrement du date (`deleteMany` puis `createMany`). Pas de `deleted_at` : un souvenir vit et meurt avec son date.

| Colonne | Type | Rôle |
|---|---|---|
| `id` | `UUID`, clé primaire | Identifiant du souvenir, généré par le domaine |
| `couple_id` | `UUID` | Couple (`core.md` règle 27) |
| `outing_id` | `UUID`, clé étrangère vers `outing(id)` (`ON DELETE CASCADE`) | Le date du souvenir |
| `day` | `DATE` | Le jour de Paris de « On l'a fait », écrit à minuit UTC comme les jours de l'agenda (R12) |
| `note` | `VARCHAR(500)`, nullable | Le mot, `OUTING_MEMORY_NOTE_MAX_LENGTH` (R12) |
| `recorded_at` | `TIMESTAMP(3)` | L'instant où il a été écrit, pour départager deux souvenirs du même jour |
| `photo_id`, `photo_content_type` | `UUID`, `VARCHAR(20)`, nullables | La photo du souvenir, comme celle du date, sous `<couple_id>/outing-photos/<photo_id>` |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `outing_memory_pkey` | `id` | Clé primaire |
| `outing_memory_couple_id_outing_id_idx` | `couple_id`, `outing_id` | Les souvenirs d'un date |
| `outing_memory_outing_id_fkey` | `outing_id` vers `outing(id)` | Le date existe |

## `outing_label`

L'agrégat `OutingLabel` (modèle `OutingLabel`, fichier `outings-outing-label.prisma`).

| Colonne | Type | Rôle |
|---|---|---|
| `id` | `UUID`, clé primaire | Identifiant ; `gen_random_uuid()` pour les étiquettes écrites par la migration |
| `couple_id` | `UUID` | Couple (`core.md` règle 27) |
| `owner_id` | `UUID` | Le partenaire qui l'a créée ; les deux la modifient (R7) |
| `name` | `VARCHAR(30)` | Nom, `OUTING_LABEL_NAME_MAX_LENGTH` (R7) |
| `color` | `VARCHAR(20)` | Une des huit teintes de `LabelColorEnum` (R7) |
| `kind` | `VARCHAR(20)` | `RESTAURANT` ou `CUSTOM` (`OutingLabelKindEnum`, R5, R8) ; une valeur inconnue répond `OUTING_LABEL_DATA_CORRUPTED` |
| `version`, `created_at`, `updated_at`, `deleted_at` | | Comme `outing` ; `created_at` ordonne la liste |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `outing_label_pkey` | `id` | Clé primaire |
| `outing_label_couple_id_created_at_idx` | `couple_id`, `created_at` | Les étiquettes d'un couple dans l'ordre de création, et leur nombre |
| `outing_label_couple_id_restaurant_key` | `couple_id`, unique partiel `WHERE kind = 'RESTAURANT' AND deleted_at IS NULL`, écrit à la main | Une seule étiquette Restaurant vivante par couple ; deux ensembles de départ au même instant, le second refusé (`OUTING_LABEL_VERSION_CONFLICT`) |

## `outing_event`

L'outbox du contexte (modèle `OutingEvent`, fichier `outings-event.prisma`), écrite dans la transaction du date ou de l'étiquette ([décision 0021](../../decisions/0021-outbox-postgresql-relais-dans-l-api.md)). Le relais des notifications de `messaging` la lit depuis la [décision 0081](../../decisions/messaging/0081-modele-des-notifications-communes.md) ([le relais](../messaging/relay.md)) : chaque événement d'un date porte son nom (`title`) et sa visibilité (`OutingFactData`), `outings.outing.photo-added` dit une photo ajoutée au date (`outingMemoryId` `null`) ou à un souvenir ; le relais n'en fait une notification que pour un date commun. La migration `20261210100000_messaging_outing_event_relay` a marqué publiés les événements écrits avant, qui ne sonneront jamais. Colonnes et index de toute outbox : `id` (l'`eventId`), `couple_id`, `aggregate_id`, `event_name`, `event_data` (`JSONB`), `user_id`, `occurred_at`, `version`, `published`, `published_at` ; `outing_event_aggregate_id_version_key` unique (deux enregistrements de la même version, le second refusé en `*_VERSION_CONFLICT`) et `outing_event_published_occurred_at_idx`.
