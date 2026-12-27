# Tables des messages

Cette page décrit les tables PostgreSQL du contexte `messaging` : leurs colonnes, leurs index et leurs contraintes. À lire avant de modifier `packages/couple/prisma/prisma/models/messaging-*.prisma` ou les adaptateurs Prisma de `FlashMessageRepository`, `InstantPhotoRepository`, `PhotoPromptRepository`, `PushSubscriptionRepository`, `NotificationPreferenceRepository`, `NotificationDigestRepository` et `OutboxEventRepository`.

Les tables naissent avec la migration `20261124200000_messaging_feed`, puis `photo_prompt` avec `20261124230000_messaging_photo_prompt` et `push_subscription` avec `20261124234500_messaging_push_subscription` (`packages/couple/prisma/prisma/migrations/`). Les dates sont des `TIMESTAMP(3)` sans fuseau, écrites en UTC par Prisma. Les octets des photos ne sont pas en base : ils sont dans le volume `files` de la VM ([décision 0027](../../decisions/0027-stockage-des-photos.md)).

## `flash_message`

L'agrégat `FlashMessage` (modèle `FlashMessage`, fichier `messaging-flash-message.prisma`).

| Colonne | Type | Rôle |
|---|---|---|
| `id` | `UUID`, clé primaire | Identifiant du mot, généré par le domaine (`FlashMessageId.generate()`, UUID v7) ; trie le fil |
| `couple_id` | `UUID` | Couple du mot (`core.md` règle 27). Aucune clé étrangère vers `couple` : chaque contexte garde ses tables |
| `owner_id` | `UUID` | Auteur, seul à pouvoir retirer le mot (R1, R6) |
| `text` | `VARCHAR(140)` | Texte, `FLASH_MESSAGE_TEXT_MAX_LENGTH` (R2) |
| `version` | `INTEGER` | Verrou optimiste : 1 à l'envoi, incrémenté par le repository |
| `created_at` | `TIMESTAMP(3)` | Heure d'envoi, montrée dans le fil (R5), fournie par `DateTimeProvider` |
| `updated_at` | `TIMESTAMP(3)` | Dernière écriture |
| `deleted_at` | `TIMESTAMP(3)`, nullable | Retrait par l'auteur (R6) : le modèle figure dans `SOFT_DELETABLE_MODELS` |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `flash_message_pkey` | `id` | Clé primaire ; une sauvegarde périmée d'un mot retiré entre-temps la heurte, traduite en `FLASH_MESSAGE_VERSION_CONFLICT` |
| `flash_message_couple_id_id_idx` | `couple_id`, `id` | Une page du fil : `couple_id` en tête (`core.md` règle 27), `id < curseur` trié décroissant |

## `instant_photo`

L'agrégat `InstantPhoto` (modèle `InstantPhoto`, fichier `messaging-instant-photo.prisma`).

| Colonne | Type | Rôle |
|---|---|---|
| `id` | `UUID`, clé primaire | Identifiant de la photo (`InstantPhotoId.generate()`, UUID v7) ; trie le fil et nomme le fichier |
| `couple_id` | `UUID` | Couple de la photo ; début de la clé du fichier |
| `owner_id` | `UUID` | Auteur (R1, R6) |
| `content_type` | `VARCHAR(20)` | Format détecté par les octets : `image/jpeg`, `image/png`, `image/webp` ou `image/heic` (`InstantPhotoContentTypeEnum`), relu par `parseEnum()` ; une valeur inconnue répond `INSTANT_PHOTO_DATA_CORRUPTED` |
| `photo_prompt_id` | `UUID`, nullable | L'invitation à laquelle répond une photo du jour ; `NULL` pour une photo spontanée (R8). Pas de clé étrangère : l'invitation n'est jamais supprimée |
| `is_late` | `BOOLEAN`, `false` par défaut | Photo du jour envoyée plus de 10 minutes après l'invitation (R8) ; toujours écrite par le domaine, le défaut ne sert qu'aux lignes d'avant la migration |
| `version`, `created_at`, `updated_at`, `deleted_at` | comme `flash_message` | Le retrait supprime aussi le fichier (R6) |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `instant_photo_pkey` | `id` | Clé primaire ; même traduction en `INSTANT_PHOTO_VERSION_CONFLICT` |
| `instant_photo_couple_id_id_idx` | `couple_id`, `id` | Une page du fil |
| `instant_photo_couple_id_photo_prompt_id_owner_id_key` | `couple_id`, `photo_prompt_id`, `owner_id`, unique partiel `WHERE deleted_at IS NULL`, écrit à la main dans la migration | Une photo du jour vivante par partenaire et par invitation (R8) : deux envois simultanés, le second traduit en `PHOTO_PROMPT_ALREADY_ANSWERED` ; sert aussi `findOfPhotoPrompts`. Une photo retirée ne compte plus |

## `photo_prompt`

L'agrégat `PhotoPrompt` (modèle `PhotoPrompt`, fichier `messaging-photo-prompt.prisma`), créé par la migration `20261124230000_messaging_photo_prompt`, qui ajoute aussi `photo_prompt_id` et `is_late` à `instant_photo`. Pas de `deleted_at` : une invitation n'est jamais retirée, et l'index unique sur le jour reste plein.

| Colonne | Type | Rôle |
|---|---|---|
| `id` | `UUID`, clé primaire | `PhotoPromptId.generate()`, UUID v7 |
| `couple_id` | `UUID` | Couple de l'invitation (`core.md` règle 27) |
| `day` | `DATE` | Jour de Paris `YYYY-MM-DD`, écrit à minuit UTC comme les jours de l'agenda ([décision 0047](../../decisions/agenda/0047-moments-de-l-agenda-en-heure-de-paris.md)) |
| `scheduled_at` | `TIMESTAMP(3)` | Instant tiré entre 9 h et 21 h, heure de Paris ; jamais rendu par l'API (R7) |
| `issued_at` | `TIMESTAMP(3)`, nullable | Envoi par la tâche planifiée ; `NULL` tant que l'invitation est secrète (R7, R8) |
| `version`, `created_at`, `updated_at` | comme `flash_message` | Le passage qui envoie l'invitation incrémente la version |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `photo_prompt_pkey` | `id` | Clé primaire |
| `photo_prompt_couple_id_day_key` | `couple_id`, `day`, unique | Une invitation par couple et par jour (R7) ; deux passages concurrents de la tâche, le second traduit en `PHOTO_PROMPT_VERSION_CONFLICT`. Sert aussi `findOfDay` |

## `push_subscription`

L'agrégat `PushSubscription` (modèle `PushSubscription`, fichier `messaging-push-subscription.prisma`), créé par la migration `20261124234500_messaging_push_subscription`. Pas de `deleted_at` : un abonnement retiré par son partenaire ou refusé par le service de notification (`404`, `410`) est supprimé pour de bon (R11), il n'a pas d'histoire et ses clés sont des secrets du téléphone. Aucune colonne n'est journalisée.

| Colonne | Type | Rôle |
|---|---|---|
| `id` | `UUID`, clé primaire | `PushSubscriptionId.generate()`, UUID v7 |
| `couple_id` | `UUID` | Couple de l'abonnement (`core.md` règle 27) |
| `owner_id` | `UUID` | Partenaire connecté sur le téléphone ; change quand l'autre partenaire abonne le même téléphone (R11) |
| `endpoint` | `VARCHAR(2048)` | Adresse `https` du service de notification du téléphone, `PUSH_SUBSCRIPTION_ENDPOINT_MAX_LENGTH` |
| `p256dh`, `auth` | `VARCHAR(128)` | Clés base64url du chiffrement de la charge, `PUSH_SUBSCRIPTION_KEY_MAX_LENGTH` |
| `version`, `created_at`, `updated_at` | comme `flash_message` | Un réabonnement incrémente la version |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `push_subscription_pkey` | `id` | Clé primaire |
| `push_subscription_couple_id_endpoint_key` | `couple_id`, `endpoint`, unique | Un abonnement par téléphone et par couple (R11) ; deux abonnements simultanés du même téléphone, le second traduit en `PUSH_SUBSCRIPTION_VERSION_CONFLICT`. Sert aussi `findByEndpoint`, `findOfOwner` et `findOfCouples` (`couple_id` en tête) |

## `messaging_notification_preference`

Les réglages de chaque partenaire (R18, modèle `NotificationPreference`, fichier `messaging-notification-preference.prisma`), créés par la migration `20261210110000_messaging_notification_preference` ([décision 0081](../../decisions/messaging/0081-modele-des-notifications-communes.md)). Une ligne par catégorie que le partenaire a touchée : pas de ligne vaut allumée, donc tout est allumé au départ sans données à migrer. Ni version ni `deleted_at` : `NotificationPreferencePrismaRepository.save` est un `upsert` Prisma (`INSERT … ON CONFLICT DO UPDATE`), idempotent, même pour deux envois au même instant.

| Colonne | Type | Rôle |
|---|---|---|
| `couple_id` | `UUID` | Couple du partenaire (`core.md` règle 27) |
| `user_id` | `UUID` | Partenaire du réglage, celui de la session : personne ne règle pour l'autre |
| `category` | `VARCHAR(20)` | Valeur de `NotificationCategoryEnum` ; seules les catégories connues sont lues (une ligne d'une catégorie retirée ne compte pas) |
| `enabled` | `BOOLEAN` | Allumée ou coupée |
| `created_at`, `updated_at` | `TIMESTAMP(3)` | Premier et dernier réglage, de `DateTimeProvider` |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `messaging_notification_preference_pkey` | `couple_id`, `user_id`, `category` | Un réglage par partenaire et catégorie ; sert `findOfPartner` et la lecture du relais, `findSwitchedOffOfCouples` (`couple_id = ANY`, `enabled = false`) |

## `messaging_notification_digest`

Les regroupements des notifications (R16, modèle `NotificationDigest`, fichier `messaging-notification-digest.prisma`), créés par la migration `20261210120000_messaging_notification_digest` ([décision 0081](../../decisions/messaging/0081-modele-des-notifications-communes.md)). Seul le relais l'écrit, dans sa transaction : pas de version. Un regroupement n'est jamais supprimé, il est vidé (`count` 0, `names` vide) après son envoi : sa ligne garde `last_sent_at`, qui limite l'écriture d'une note à une notification par heure, et ne compte qu'une ligne par destinataire et par clé (deux pour les courses, une par maison, deux par note écrite).

| Colonne | Type | Rôle |
|---|---|---|
| `couple_id` | `UUID` | Couple (`core.md` règle 27) |
| `recipient_id` | `UUID` | Le partenaire prévenu : l'autre que l'auteur des gestes (R14) |
| `key` | `VARCHAR(80)` | Ce qui est regroupé : `GROCERIES:HOME`, `NOTE:<noteId>` (`NOTE_WRITING_DIGEST_KEY_PREFIX`) |
| `kind`, `category` | `VARCHAR(40)`, `VARCHAR(20)` | Genre (`PushNotificationKindEnum`) et catégorie (`NotificationCategoryEnum`) de la notification à envoyer ; seules les valeurs connues sont lues |
| `title` | `VARCHAR(120)`, nullable | Le nom de la chose (une note), contenu du couple jamais journalisé |
| `path` | `VARCHAR(200)` | La route de la PWA à ouvrir (R17) |
| `count` | `INTEGER` | Les gestes comptés depuis le dernier vidage ; un produit retrouvé « on l'a » en retire un, et peut le faire passer sous zéro |
| `names` | `JSONB` | Les trois premiers noms (`NOTIFICATION_DIGEST_MAX_NAMES`), tableau de chaînes |
| `last_gesture_at` | `TIMESTAMP(3)` | Le dernier geste : le regroupement part `NOTIFICATION_DIGEST_QUIET_MS` (2 minutes) après |
| `last_sent_at` | `TIMESTAMP(3)`, nullable | Le dernier envoi ; une note ne repart pas avant `NOTE_WRITING_NOTIFICATION_MIN_INTERVAL_MS` (1 heure) |

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `messaging_notification_digest_pkey` | `couple_id`, `recipient_id`, `key` | Un regroupement par destinataire et clé ; sert `findOfKeys` (`FOR UPDATE`) et l'`INSERT … ON CONFLICT DO UPDATE` de `saveAll` (un `unnest` pour tous) |

`claimQuiet` lit entre couples, comme la réserve de l'outbox : `last_gesture_at <= now - 2 min AND (count <> 0 OR names <> '[]') FOR UPDATE SKIP LOCKED`, sans index (quelques lignes pour un couple).

## `messaging_event`

L'outbox du contexte (modèle `MessagingEvent`, fichier `messaging-event.prisma`, [décision 0021](../../decisions/0021-outbox-postgresql-relais-dans-l-api.md)), de même forme que `agenda_event` : écrite dans la transaction qui sauvegarde le mot, la photo ou les invitations d'un passage de la tâche, sans clé étrangère vers eux. Aucun événement ne porte le texte d'un mot ni la photo, ni l'heure tirée d'une invitation ; les événements d'envoi portent `ownerId`, ceux d'une invitation ont l'UUID nul pour `user_id`.

| Index ou contrainte | Colonnes | Pourquoi |
|---|---|---|
| `messaging_event_pkey` | `id` | `eventId` généré par le domaine |
| `messaging_event_aggregate_id_version_key` | `aggregate_id`, `version`, unique | Deux sauvegardes concurrentes du même élément : la seconde échoue, traduite en `*_VERSION_CONFLICT` |
| `messaging_event_published_occurred_at_idx` | `published`, `occurred_at` | Lecture du relais : les événements non publiés, dans l'ordre |

## Lecture des outbox par le relais

Le relais des notifications ([le relais](relay.md)) lit `note_event`, `agenda_event`, `messaging_event`, `wishlist_event` (des envies, [ses tables](../wishlist/tables.md)) `outing_event` (des dates, [ses tables](../outings/tables.md), décision 0081) et `grocery_event` (des courses, [ses tables](../groceries/tables.md), née vide) par `OutboxEventPrismaRepository` : `published = false`, trié par `occurred_at` puis `id`, `FOR UPDATE SKIP LOCKED`, une requête par table servie par l'index `(published, occurred_at)`, puis `published = true` et `published_at` par un `updateMany` par table. La migration `20261124234500_messaging_push_subscription` a marqué publiés, à l'heure de son déploiement, tous les événements non publiés de ces trois tables : les événements d'avant le relais ne notifient personne. La migration `20261210100000_messaging_outing_event_relay` a fait de même pour `outing_event`. `pairing_event` n'est pas lu.
