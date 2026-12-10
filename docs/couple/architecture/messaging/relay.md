# Relais des notifications

Cette page décrit le relais de l'outbox et l'envoi des notifications Web Push : ce qu'il lit, dans quel ordre, comment il évite d'envoyer deux fois et ce qu'il fait d'un échec. À lire avant de toucher à `OutboxRelayScheduler`, à `RelayOutboxEventsUseCase`, à `PushNotificationService` ou à une outbox.

## Rôle et limites

Le relais transforme les événements nouveaux des notes, de l'agenda, des messages, des envies et des dates en notifications discrètes (R10 et R11 des messages, R10 et R21 de l'agenda, R9 des notes, R10 à R12 des envies). Il tourne dans le processus de l'API, sans worker ni file ([décision 0021](../../decisions/0021-outbox-postgresql-relais-dans-l-api.md)). Ses choix techniques sont ceux de la [décision 0051](../../decisions/messaging/0051-relais-des-notifications.md). Le service worker qui affiche la notification arrive avec la PWA.

## Comment c'est construit

| Élément | Rôle | Chemin |
|---|---|---|
| `OutboxRelayScheduler` | Un passage toutes les cinq secondes (`OUTBOX_RELAY_TICK_INTERVAL_MS`) si `OUTBOX_RELAY_ENABLED` vaut `true`, jamais deux à la fois ; un échec est journalisé et repris au passage suivant | `apps/couple/api/src/modules/messaging/primary/scheduler/outbox-relay.scheduler.ts` |
| `RelayOutboxEventsUseCase` | Dans une transaction (`UnitOfWork`) : réserve un lot, notifie, marque le lot publié à l'heure du passage | `application/use-cases/relay-outbox-events.use-case.ts` |
| `OutboxEventRepository`, `OutboxEventPrismaRepository` | `claimPending(limit)` : la seule lecture du relais entre couples ; `markPublished(events, publishedAt)` | `domain/ports/`, `apps/couple/api/src/modules/messaging/secondary/repositories/` |
| `pushNotificationsOf` | La table explicite des `EVENT_NAME` qui notifient : genre, catégorie, destinataires, titre, détail et adresse à ouvrir ; une notification par couple, genre, catégorie, destinataires, titre, détail et adresse dans un lot ; ce que dit chaque notification est dans `push-notification-notices.ts` (titre et jour lus dans les données par `notification-paths.ts`), les règles `toPartner` et `toBoth` dans `push-notification-rules.ts` ; les conditions sur les données (`createdWith`, `claimedByPartner`) sont dans `push-notification-conditions.ts`, les destinataires du rappel d'une tâche dans `push-notification-reminder.ts` | `domain/models/push-notification-plan.ts` |
| `PushNotificationService` | Lit d'une requête les abonnements des couples du lot et d'une autre les catégories coupées de leurs partenaires (`NotificationPreferenceRepository.findSwitchedOffOfCouples`, R18), écarte les livraisons d'une catégorie coupée par le propriétaire du téléphone (`deliveriesOf`), envoie toutes les autres ensemble, oublie les abonnements disparus | `domain/services/push-notification.service.ts` |
| `NotificationDigestService`, `digestsWith`, `flushOf` | Regroupement (R16, décision 0081) : une règle `digestedToPartner` fait d'un événement un geste (`DigestGesture` : clé, +1 ou -1, nom) au lieu d'une notification ; `collect` lit d'une requête les partenaires des couples (`PairedCoupleProvider.findPartnersOf`), d'une autre les regroupements touchés (`findOfKeys`, verrouillés), y compte les gestes pour l'autre partenaire et les écrit d'un seul `saveAll` ; `release` réserve les regroupements calmes depuis 2 minutes (`claimQuiet`), envoie ceux qui comptent quelque chose et que l'heure d'une note permet, vide les envoyés (`last_sent_at` à l'heure du passage) et ceux qui ne comptent rien | `domain/services/notification-digest.service.ts`, `domain/models/notification-digest*.ts` |
| `notificationPlanWith`, `NotificationPlanner` | Fait d'une table de règles le planificateur du relais : notifications à envoyer, chacune une fois, et gestes à regrouper ; `PushNotificationService` le reçoit, `pushNotificationsOf` en production, une table de faux événements dans les specs | `domain/models/notification-planner.ts` |
| `PushNotificationSender`, `WebPushNotificationSender` | Port d'envoi et son adaptateur `web-push` : charge `{ "kind", "title", "detail", "path" }` (`pushPayloadOf`, décision 0081), `TTL` de 12 heures, urgence `high`, `Topic` égal au genre pour une notification discrète, sans titre ni détail (`pushTopicOf` ; aucun sinon, pour que deux choses nommées ne se remplacent pas), 2 secondes au plus par requête | `domain/ports/push-notification-sender.ts`, `apps/couple/api/src/modules/messaging/secondary/providers/` |

Les chemins sans préfixe partent de `packages/couple/server-business-logic/src/messaging/`.

## Ce qui notifie qui

| Événement | Genre, catégorie, adresse | Téléphones |
|---|---|---|
| `FlashMessageSentEvent`, `InstantPhotoSentEvent` (spontanée ou photo du jour) | `MESSAGE_RECEIVED`, `MESSAGES`, `/messages` ; ni titre ni détail (R10) | Ceux de l'autre partenaire |
| `PhotoPromptIssuedEvent` | `PHOTO_PROMPT_ISSUED`, aucune catégorie, `/messages` | Ceux des deux partenaires |
| `CalendarEventCreatedEvent` de visibilité `SHARED`, `CalendarEventSharedEvent` | `CALENDAR_EVENT_ADDED`, `AGENDA`, `/agenda?day=<jour>` et détail `{ day }` si les données portent `day`, sinon `/agenda` | Ceux de l'autre partenaire |
| `NoteCreatedEvent` de visibilité `SHARED`, `NoteSharedEvent` | `NOTE_SHARED`, `NOTES`, `/lists/<noteId>` (l'`aggregate_id` de l'événement) | Ceux de l'autre partenaire |
| `WishSetAsideEvent`, `WishRestoredEvent`, `WishWithdrawnEvent` avec `claimedByPartner` à `true` | `WISH_SET_ASIDE`, `WISH_AVAILABLE_AGAIN`, `WISH_WITHDRAWN`, `WISHLIST`, `/wishlist` | Ceux de l'autre partenaire, le seul qui puisse avoir pris l'envie de l'auteur ; l'auteur n'est jamais prévenu ([décision 0061](../../decisions/wishlist/0061-modele-des-envies.md)) |
| `CalendarTaskReminderDueEvent` | `CALENDAR_TASK_REMINDER`, aucune catégorie, `/agenda`, avec le titre de la tâche ([décision 0075](../../decisions/agenda/0075-taches-qui-se-repetent.md)) | Qui la fait (R21 de l'agenda) : ceux de l'auteur pour « Moi » et pour une tâche « rien que pour moi », ceux de l'autre pour « Toi », ceux des deux pour « Nous deux » ; lus dans les données (`ownerId`, `audience`, `visibility`), l'événement a pour `user_id` l'UUID nul de la tâche planifiée |
| Tout autre événement, dont les autres événements d'une tâche, ou une donnée illisible | aucun | aucun ; l'événement est marqué publié |

« L'autre partenaire » est tout téléphone abonné du couple dont le propriétaire n'est pas le `user_id` de l'événement. Un téléphone dont le propriétaire a coupé la catégorie de la notification (R18) ne reçoit rien, et rien n'est gardé pour plus tard ; l'invitation photo et le rappel d'une tâche n'ont pas de catégorie et sonnent toujours.

## Points d'attention

- **Ordre.** Une requête par outbox, `WHERE published = false ORDER BY occurred_at, id LIMIT 50 FOR UPDATE SKIP LOCKED`, servie par l'index `(published, occurred_at)` ; les cinq résultats (`note_event`, `agenda_event`, `messaging_event`, `wishlist_event`, `outing_event`) sont fusionnés par `occurred_at` puis identifiant et coupés à 50. Les lignes réservées en trop restent non publiées et passent au tour suivant.
- **Regroupement.** Chaque passage, même sans événement, lit les regroupements calmes (une requête de plus, sur une table de quelques lignes). L'ordre d'un passage : gestes du lot comptés (leur `last_gesture_at` vaut l'heure du passage, ils ne partent donc jamais au passage qui les compte), puis regroupements calmes envoyés et vidés, puis toutes les livraisons ensemble, réglages appliqués (R18) : un regroupement d'une catégorie coupée est vidé sans rien envoyer. Un compte à zéro ou moins (un produit manquant puis retrouvé « on l'a ») n'envoie rien. Les délais sont des constantes du domaine (`NOTIFICATION_DIGEST_QUIET_MS`, `NOTE_WRITING_NOTIFICATION_MIN_INTERVAL_MS`), pas des variables d'environnement. Limite connue : deux processus de l'API qui créeraient au même instant le même regroupement encore absent écraseraient l'un le compte de l'autre (l'`upsert` écrit l'état calculé) ; une seule API tourne, et son relais ne chevauche jamais deux passages.
- **Au moins une fois.** La réserve, les envois et le marquage partagent une transaction. Une erreur de base ou un délai de transaction annule tout : le lot repart au passage suivant. Les envois partent en parallèle et `PUSH_REQUEST_TIMEOUT_MS` les borne sous `DB_TX_TIMEOUT_MS`.
- **Jamais deux fois en temps normal.** Deux processus ou deux passages se partagent les lignes par `SKIP LOCKED`, et `markPublished` ne touche que `published = false`.
- **Un refus n'est jamais réessayé.** `404` et `410` font oublier l'abonnement (R11) ; toute autre erreur est journalisée (`pushSubscriptionId`, genre, statut) et l'événement est publié quand même. Une ligne illisible ne bloque pas la file : elle ne notifie personne.
- **L'historique ne sonne pas.** La migration `20261124234500_messaging_push_subscription` a marqué publiés les événements écrits avant le relais, et `20261210100000_messaging_outing_event_relay` ceux de `outing_event`, lue depuis la décision 0081. `pairing_event` n'est pas lu.
- **Pas de contenu dans les journaux.** Ni un log, ni une erreur ne portent un texte, un titre, un détail, une photo, l'adresse d'un téléphone ou ses clés (`core.md` règles 30 et 33). La charge, chiffrée de bout en bout par Web Push, porte le titre et le détail que la règle donne (décision 0081, rappel d'une tâche compris, décision 0075), jamais le texte d'un mot ni une photo (R10) ; un `title` est lu dans les données de l'événement, que chaque contexte écrit (serveur B). L'erreur de `web-push` porte l'adresse : seul son statut est journalisé.
- **Le relais n'est pas un abonné de `EventPublisher`** : la publication en processus après chaque sauvegarde reste un simple journal, sinon chaque notification partirait deux fois.
- **E2E.** Le minuteur est coupé (`OUTBOX_RELAY_ENABLED=false`) ; `MessagingTestApp.relay()` appelle `tick()` et un `FakePushNotificationSender` remplace l'envoi réel.

## Décisions liées

- [Décision 0021](../../decisions/0021-outbox-postgresql-relais-dans-l-api.md) : outbox PostgreSQL relayée dans l'API
- [Décision 0051](../../decisions/messaging/0051-relais-des-notifications.md) : choix techniques du relais
- [Décision 0004](../../decisions/0004-noms-evenements-litteral.md) : la table explicite des `EVENT_NAME`
