# Tables des envies

Cette page décrit les cinq tables PostgreSQL du contexte `wishlist` : leurs colonnes, leurs index et leurs contraintes. À lire avant de modifier `packages/couple/prisma/prisma/models/wishlist-*.prisma` ou les adaptateurs Prisma de `WishRepository`, `WishClaimRepository`, `WishLabelRepository` et `GiftIdeaRepository`.

Les tables naissent avec la migration `20261202100000_wishlist_wishes` (`packages/couple/prisma/prisma/migrations/`), sur des tables vides : les index s'y créent sans `CONCURRENTLY`. La migration `20261202200000_wishlist_wish_photo` ajoute les deux colonnes nullables de la photo, sans index. La migration `20261204100000_wishlist_gift_ideas` crée `wishlist_gift_idea`, table neuve et vide, avec son index ([décision 0067](../../decisions/wishlist/0067-modele-des-idees.md)). Les dates techniques sont des `TIMESTAMP(3)` sans fuseau, écrites en UTC par Prisma ([décision 0061](../../decisions/wishlist/0061-modele-des-envies.md)).

## `wishlist_wish`

L'agrégat `Wish` (modèle `Wish`, fichier `wishlist-wish.prisma`). Aucune relation Prisma vers `wishlist_wish_claim` : aucune lecture d'une envie ne peut inclure qui l'a prise (R7).

| Colonne | Type | Rôle |
|---|---|---|
| `id` | `UUID`, clé primaire | Identifiant de l'envie, généré par le domaine (`WishId.generate()`, UUID v7) |
| `couple_id` | `UUID` | Couple de l'envie (`core.md` règle 27) |
| `owner_id` | `UUID` | Auteur de l'envie (R1) |
| `title` | `VARCHAR(120)` | Titre, `WISH_TITLE_MAX_LENGTH` (R2) |
| `price_cents` | `INTEGER`, nullable | Prix en centimes d'euro, de 0 à `WISH_PRICE_MAX_CENTS` (R2) |
| `size`, `shoe_size`, `color` | `VARCHAR(40)`, nullables | Taille, pointure, couleur, `WISH_DETAIL_MAX_LENGTH` (R2) |
| `link` | `VARCHAR(2000)`, nullable | Adresse `http(s)` de la page, `WISH_LINK_MAX_LENGTH` (R2) |
| `note` | `VARCHAR(2000)`, nullable | Note en texte simple, `WISH_NOTE_MAX_LENGTH` (R2) |
| `desire_level` | `VARCHAR(20)` | `HIGH`, `MEDIUM` ou `LOW` (`WishDesireLevelEnum`, R4), relu par `parseEnum()` ; une valeur inconnue répond `WISH_DATA_CORRUPTED` |
| `desire_rank` | `SMALLINT` | Rang du niveau (0 pour `HIGH` à 2 pour `LOW`, `wishDesireRankOf`), écrit avec lui : les listes trient dessus dans la requête (R4) |
| `label_id` | `UUID`, nullable, clé étrangère vers `wishlist_wish_label(id)` (`ON DELETE SET NULL`) | L'étiquette de l'envie, `null` sans étiquette (R6) ; remise à `null` quand l'étiquette est supprimée, sans changer `version` |
| `photo_id` | `UUID`, nullable | Identifiant de la photo actuelle (`WishPhotoId`, neuf à chaque photo), `null` sans photo ; le fichier est `<couple_id>/wish-photos/<photo_id>` dans le stockage de fichiers (R2, décision 0061) |
| `photo_content_type` | `VARCHAR(20)`, nullable | `image/jpeg`, `image/png`, `image/webp` ou `image/heic` (`InstantPhotoContentTypeEnum`), lu dans les octets ; posé avec `photo_id` : l'un sans l'autre, ou un type inconnu, répond `WISH_DATA_CORRUPTED` |
| `status` | `VARCHAR(20)` | `AVAILABLE` ou `SET_ASIDE` (`WishStatusEnum`, R9), relu par `parseEnum()` |
| `version` | `INTEGER` | Verrou optimiste : 1 à la création, incrémenté par le repository |
| `created_at`, `updated_at` | `TIMESTAMP(3)` | `EntityMetadata` du domaine ; `created_at` ordonne chaque niveau, la plus récente d'abord (R4) |
| `deleted_at` | `TIMESTAMP(3)`, nullable | Suppression douce (R12) : le modèle figure dans `SOFT_DELETABLE_MODELS` |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `wishlist_wish_pkey` | `id` | Clé primaire |
| `wishlist_wish_couple_id_owner_id_desire_rank_created_at_idx` | `couple_id`, `owner_id`, `desire_rank`, `created_at` | « Mes envies » et « Ses envies » dans l'ordre de R4 ; `couple_id` en tête |
| `wishlist_wish_couple_id_label_id_idx` | `couple_id`, `label_id` | Les envies d'une étiquette, à libérer quand elle est supprimée (`clearLabel`) |
| `wishlist_wish_label_id_fkey` | `label_id` vers `wishlist_wish_label(id)` | Une étiquette existe ; jamais effacée (suppression douce), le `SET NULL` ne joue pas |

## `wishlist_wish_claim`

L'agrégat `WishClaim` (modèle `WishClaim`, fichier `wishlist-wish-claim.prisma`), « Je m'en occupe » : privé au partenaire qui offre (R7, R8). Pas de clé étrangère vers `wishlist_wish` : le claim d'une envie supprimée est supprimé avec elle, dans la même transaction (`deleteOfWish`, R12).

| Colonne | Type | Rôle |
|---|---|---|
| `id` | `UUID`, clé primaire | Identifiant, généré par le domaine (`WishClaimId.generate()`) |
| `couple_id` | `UUID` | Couple (`core.md` règle 27) |
| `owner_id` | `UUID` | Le partenaire qui offre, jamais l'auteur de l'envie (R7) ; chaque lecture filtre dessus, sauf celle des notifications (`findByWish`) |
| `wish_id` | `UUID` | L'envie prise |
| `purchased` | `BOOLEAN` | La case « Acheté » (R8) |
| `version` | `INTEGER` | Verrou optimiste |
| `created_at`, `updated_at` | `TIMESTAMP(3)` | `EntityMetadata` du domaine |
| `deleted_at` | `TIMESTAMP(3)`, nullable | « Je ne m'en occupe plus », ou l'envie supprimée (R12) : le modèle figure dans `SOFT_DELETABLE_MODELS` |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `wishlist_wish_claim_pkey` | `id` | Clé primaire ; une sauvegarde périmée d'un claim retiré entre-temps la heurte, traduite en `WISH_CLAIM_VERSION_CONFLICT` |
| `wishlist_wish_claim_couple_id_owner_id_idx` | `couple_id`, `owner_id` | « À offrir », les claims d'un partenaire |
| `wishlist_wish_claim_couple_id_wish_id_key` | `couple_id`, `wish_id`, unique partiel `WHERE deleted_at IS NULL`, écrit à la main dans la migration | Un seul claim vivant par envie : un second « Je m'en occupe » au même instant est traduit en `WISH_CLAIM_ALREADY_TAKEN` (409) |

## `wishlist_wish_label`

L'agrégat `WishLabel` (modèle `WishLabel`, fichier `wishlist-wish-label.prisma`), copie de `calendar_label` (R6).

| Colonne | Type | Rôle |
|---|---|---|
| `id` | `UUID`, clé primaire | Identifiant, généré par le domaine (`WishLabelId.generate()`) |
| `couple_id` | `UUID` | Couple (`core.md` règle 27) |
| `owner_id` | `UUID` | Partenaire qui l'a créée ; les deux la modifient et la suppriment (R6) |
| `name` | `VARCHAR(30)` | Nom, `WISH_LABEL_NAME_MAX_LENGTH` (R6) |
| `color` | `VARCHAR(20)` | Une des huit couleurs de `LabelColorEnum`, relue par `parseEnum()` ; une valeur inconnue répond `WISH_LABEL_DATA_CORRUPTED` |
| `version`, `created_at`, `updated_at`, `deleted_at` | | Comme `calendar_label` |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `wishlist_wish_label_pkey` | `id` | Clé primaire ; une sauvegarde périmée d'une étiquette supprimée la heurte, traduite en `WISH_LABEL_VERSION_CONFLICT` |
| `wishlist_wish_label_couple_id_created_at_idx` | `couple_id`, `created_at` | La liste du couple dans l'ordre de création, et son compte (`WISH_LABEL_MAX_COUNT`) |

## `wishlist_gift_idea`

L'agrégat `GiftIdea` (modèle `GiftIdea`, fichier `wishlist-gift-idea.prisma`), les idées de cadeaux de chaque partenaire pour l'autre ([décision 0067](../../decisions/wishlist/0067-modele-des-idees.md)). Privée à son auteur : chaque requête filtre sur `couple_id` et `owner_id` de celui qui lit, l'autre partenaire n'y trouve rien (R13, R16). Aucune relation vers `wishlist_wish`, `wishlist_wish_claim` ni `wishlist_wish_label`, et aucune ligne dans `wishlist_event` : rien ne réagit à une idée.

| Colonne | Type | Rôle |
|---|---|---|
| `id` | `UUID`, clé primaire | Identifiant, généré par le domaine (`GiftIdeaId.generate()`, UUID v7) |
| `couple_id` | `UUID` | Couple (`core.md` règle 27) |
| `owner_id` | `UUID` | Celui qui offre, seul à lire et écrire l'idée (R13, R16) |
| `title`, `price_cents`, `size`, `shoe_size`, `color`, `link`, `note` | comme `wishlist_wish` | La fiche d'une envie, mêmes bornes (R14) |
| `desire_level`, `desire_rank` | comme `wishlist_wish` | « Elle me plaît… » (`WishDesireLevelEnum`) et son rang, relu par `parseEnum()` ; une valeur inconnue répond `GIFT_IDEA_DATA_CORRUPTED` |
| `photo_id`, `photo_content_type` | `UUID` et `VARCHAR(20)`, nullables | Comme une envie ; le fichier est `<couple_id>/gift-idea-photos/<photo_id>` (`GiftIdeaPhotoId`, neuf à chaque photo) ; l'un sans l'autre, ou un type inconnu, répond `GIFT_IDEA_DATA_CORRUPTED` |
| `planned` | `BOOLEAN` | « Je vais l'offrir » : l'idée est dans « À offrir » (R15) |
| `purchased` | `BOOLEAN` | « Acheté », seulement sur une idée prévue ; remis à faux quand elle ne l'est plus (R15) |
| `version` | `INTEGER` | Verrou optimiste : 1 à la création, incrémenté par le repository (`GIFT_IDEA_VERSION_CONFLICT`) |
| `created_at`, `updated_at` | `TIMESTAMP(3)` | `EntityMetadata` du domaine ; `created_at` ordonne chaque niveau, la plus récente d'abord |
| `deleted_at` | `TIMESTAMP(3)`, nullable | Suppression douce (R16) : le modèle figure dans `SOFT_DELETABLE_MODELS` |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `wishlist_gift_idea_pkey` | `id` | Clé primaire ; une sauvegarde périmée d'une idée supprimée entre-temps la heurte, traduite en `GIFT_IDEA_VERSION_CONFLICT` |
| `wishlist_gift_idea_list_idx` | `couple_id`, `owner_id`, `planned`, `desire_rank`, `created_at` | « Mes idées » de l'auteur : les idées pas encore prévues d'abord, puis par niveau, la plus récente d'abord ; `couple_id` et `owner_id` en tête. Nom donné à la main : le nom par défaut passerait 63 signes |

## `wishlist_event`

L'outbox du contexte (modèle `WishlistEvent`, fichier `wishlist-event.prisma`, [décision 0021](../../decisions/0021-outbox-postgresql-relais-dans-l-api.md)), de même forme que `agenda_event`, écrite dans la transaction de l'envie, du claim ou de l'étiquette. Le relais de `messaging` la lit : `wishlist.wish.set-aside`, `wishlist.wish.restored` et `wishlist.wish.withdrawn` portent `claimedByPartner`, qui décide de la notification du partenaire (R10 à R12). Les événements d'une envie (`created`, `edited`, `set-aside`, `restored`, `withdrawn`) portent son titre (`title`), pour la notification de l'autre partenaire ([décision 0081](../../decisions/messaging/0081-modele-des-notifications-communes.md)) ; aucun ne porte les détails, le lien ni le nom d'une étiquette, et une idée de cadeau n'écrit rien.

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `wishlist_event_pkey` | `id` | `eventId` généré par le domaine |
| `wishlist_event_aggregate_id_version_key` | `aggregate_id`, `version`, unique | Deux sauvegardes concurrentes du même agrégat : la seconde échoue, traduite en `*_VERSION_CONFLICT` |
| `wishlist_event_published_occurred_at_idx` | `published`, `occurred_at` | Lecture du relais : les événements non publiés, dans l'ordre |
