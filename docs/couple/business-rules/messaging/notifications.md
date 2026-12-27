# Règles des notifications de ce que fait l'autre

Ce que le couple veut que l'app impose quand un partenaire ajoute, modifie ou supprime quelque chose en commun : qui est prévenu, de quoi, avec quel détail, regroupé comment, et comment couper une catégorie. À lire avant de toucher aux notifications d'un contexte. L'envoi et l'abonnement des téléphones suivent R10 et R11 des [règles des messages](rules.md). Les lignes « Dans le code » arrivent avec chaque lot.

## Qui est prévenu, de quoi

### R12. Un geste de l'autre sur ce qui est commun me prévient

Quand mon âme sœur ajoute, modifie, supprime, coche ou fait quelque chose de commun, mon téléphone me prévient :

| Catégorie | Gestes qui préviennent |
|---|---|
| Messages et photos | un mot flash, une photo |
| Agenda | un événement commun ajouté, modifié ou supprimé ; une tâche commune ajoutée, modifiée, supprimée ou cochée |
| Wishlist | une envie de sa liste ajoutée, modifiée ou supprimée ; une de mes envies mise de côté, remise ou retirée (comme aujourd'hui) |
| Dates | un date de « Nos dates » ajouté, modifié ou supprimé ; « On l'a fait », « On y retourne » ; un souvenir modifié ; une photo ajoutée |
| Courses | ma liste « Chez moi », changée par l'autre : un produit qui manque ou qu'on a ; un produit ou un rayon ajouté, modifié ou supprimé |
| Listes et notes | une liste ou une note commune créée, partagée ou supprimée ; de l'écriture dans une liste ou une note commune |

- Dans le code (serveur B) : chaque contexte écrit ses gestes dans son outbox, dans la transaction du geste ; le relais les lit toutes (`note_event`, `agenda_event`, `messaging_event`, `wishlist_event`, `outing_event`, `grocery_event`) et `pushNotificationsOf` (`messaging/domain/models/push-notification-plan.ts`) en fait une notification par la table de chaque contexte (`push-notification-rules-agenda.ts`, `-wishlist.ts`, `-outings.ts`, `-notes.ts`, `-groceries.ts`). Agenda : `CalendarEventCreatedEvent`, `CalendarEventSharedEvent`, `CalendarEventEditedEvent`, `CalendarEventDeletedEvent`, `CalendarTaskCreatedEvent`, `CalendarTaskEditedEvent`, `CalendarTaskDeletedEvent`, `CalendarTaskCheckedEvent`. Wishlist : `WishCreatedEvent` (`WISH_ADDED`), `WishEditedEvent`, `WishWithdrawnEvent` (`WISH_DELETED`, ou `WISH_WITHDRAWN` pour qui l'avait prise), et la mise de côté comme avant. Dates : `OutingCreatedEvent`, `OutingSharedEvent`, `OutingEditedEvent`, `OutingDeletedEvent`, `OutingMarkedDoneEvent`, `OutingRevisitedEvent`, `OutingMemoryEditedEvent`, `OutingPhotoAddedEvent` (photo nouvelle d'un date ou d'un souvenir). Listes et notes : `NoteCreatedEvent`, `NoteSharedEvent`, `NoteDeletedEvent`, `NoteWrittenEvent` (écrit par `SaveNoteDocumentUseCase` au nom de la connexion qui enregistre). Courses : les événements `groceries.*` de `grocery_event` (produit marqué ou retrouvé dans la maison de l'autre, créé, modifié, supprimé ; rayon créé, renommé, supprimé ; ordre des rayons ; décision 0087). Un geste qui ne change rien (marquer un produit qui manque déjà) n'écrit aucun événement.
- Source : [décision 0080](../../decisions/messaging/0080-prevenu-de-ce-que-fait-l-autre.md). Validée par : Thomas De Sousa, 2026-12-10 (« allez go »).

### R13. Jamais ce qui est secret

Je ne suis jamais prévenu de ce que l'autre garde pour soi :

- ses idées de cadeau ;
- ce qu'il ou elle met de côté dans ma liste d'envies ;
- ses dates, listes, notes, événements et tâches privés ;
- ce qu'il ou elle change dans sa propre liste de courses (décision 0086).

Une chose qui devient privée ne prévient pas, comme si elle disparaissait.

- Dans le code (serveur B) : les événements disent la visibilité après le geste, et chaque règle d'une chose qui peut être privée n'envoie que pour `SHARED` (`createdWith`) : un événement, une tâche, un date, une liste ou une note privés, ou rendus privés, ne préviennent personne. Une idée de cadeau n'écrit aucun événement, un « Je m'en occupe » (`WishClaimCreatedEvent`) n'a pas de règle. Un geste dans sa propre maison n'écrit jamais d'événement : `GroceryProduct.markMissingIn` et `unmarkMissingIn` n'enregistrent rien quand la liste est la maison de qui agit (`GroceryList.isHomeOf`), et un produit créé ne dit `missingAtHome` que s'il manque dans la maison de l'autre (décision 0087).
- Source : décision 0080, [règles des envies](../wishlist/rules.md), courses : décision 0086. Validée par : Thomas De Sousa, 2026-12-10 (« allez go ») et 2026-12-27.

### R14. Jamais mes propres gestes

Ce que je fais ne me prévient pas, même depuis mon autre téléphone.

- Dans le code (serveur A) : chaque règle de `pushNotificationsOf` vise l'autre partenaire que l'auteur de l'événement (`toPartner`, `excludedPartnerId` = `user_id` de l'événement) ; seuls l'invitation photo (`toBoth`) et le rappel d'une tâche (`recipientId`) font autrement.
- Source : décision 0080. Validée par : Thomas De Sousa, 2026-12-10 (« allez go »).

## Ce que dit la notification

### R15. Avec le détail

La notification dit la catégorie, ce qui s'est passé et le nom de la chose : « Nouvelle envie : Ton âme sœur a ajouté « Sac en cuir » à sa wishlist », « Événement supprimé : Ton âme sœur a supprimé « Dîner chez Léa » du samedi 12 ». Un mot flash et une photo restent sans contenu (R10).

- Dans le code (serveur A) : `PushNotification` porte `kind`, `category`, `title` (le `title` des données de l'événement, sinon `null`), `detail` (`{ day }` pour un événement de l'agenda, `{ count, names }` pour un regroupement, sinon `null`) et `path` ; la charge Web Push est `{ kind, title, detail, path }` (`pushPayloadOf`), jamais journalisée. Les règles sont dans `push-notification-notices.ts` (`thingNoticeOf`, `calendarEventNoticeOf`). Serveur B : les événements portent le nom de la chose dans `title` (événement, tâche, envie, date, liste ou note, produit) et le jour d'un événement ou d'une tâche dans `day`, jamais dans un log. Dans la PWA, `pushPhraseOf` (`apps/couple/web/src/app/sw-push-phrase.ts`) compose la phrase de `notification.<KIND>` (`title` et `body` de `messaging/push.json`) avec le titre entre guillemets (« quelque chose » sans titre), le jour (« du samedi 12 »), le nombre et les noms.
- Source : décision 0080. Validée par : Thomas De Sousa, 2026-12-10 (« allez go »).

### R16. Regroupé quand les gestes s'enchaînent

- **Courses** : les gestes de l'autre sur ma liste font une seule notification, deux minutes après son dernier geste : « Chez moi a été modifiée : Ton âme sœur a ajouté 3 produits à acheter : Lait, Déodorant, Lavettes microfibre. » Trois noms au plus, puis « et N autres » (décision 0086).
- **Écriture** : écrire dans une note ou une liste commune fait une notification quand l'autre s'arrête d'écrire, au plus une par heure et par note : « Noël a été modifiée ».
- **Le reste** : une notification par geste.

- Dans le code (serveur B) : `GROCERIES:HOME` (`GROCERIES_HOME_DIGEST_KEY`, genre `GROCERIES_HOME_CHANGED`) compte +1 avec le nom pour un produit marqué par l'autre dans ma maison ou créé qui y manque, -1 pour un produit retrouvé ; la clé et le genre gardent leur nom (décision 0087), le titre est « Chez moi a été modifiée » (`messaging/push.json` de la PWA) ; `GROCERIES:CATALOG` (`GROCERIES_CATALOG_CHANGED`) compte, sans nom, les produits créés ailleurs, modifiés ou supprimés et les rayons créés, renommés, supprimés ou rangés (`push-notification-rules-groceries.ts`) ; `NOTE:<noteId>` (`NOTE_WRITTEN`) compte l'écriture dans une note commune (`push-notification-rules-notes.ts`). Dans la PWA, trois noms au plus, puis « et N autres » (`sw-push-phrase.ts`).
- Dans le code (serveur A) : une règle `digestedToPartner` fait d'un événement un geste de clé `GROCERIES:HOME` ou `NOTE:<noteId>` (+1 ou -1, un nom) ; le relais le compte dans la table `messaging_notification_digest` pour l'autre partenaire (`NotificationDigestService.collect`), puis envoie le regroupement `NOTIFICATION_DIGEST_QUIET_MS` (2 minutes) après le dernier geste, avec `detail` `{ count, names }` (trois noms au plus), et le vide (`release`, `flushOf`) ; une note ne repart pas avant `NOTE_WRITING_NOTIFICATION_MIN_INTERVAL_MS` (1 heure) après son dernier envoi ; un produit retrouvé avant l'envoi retire son nom et son compte, un compte à zéro n'envoie rien.
- Source : décision 0080. Validée par : Thomas De Sousa, 2026-12-10 (« allez go »).

### R17. Toucher la notification ouvre la chose

Je touche la notification : l'app ouvre l'envie, le date, le jour de l'agenda, la liste, la note ou ma liste de courses « Chez moi » (décision 0086). Une chose supprimée ouvre son onglet.

- Dans le code (serveur A) : `path` est une route de `WebRouterEnum` (`notification-paths.ts`) : `/messages` pour un mot, une photo et l'invitation ; `/agenda?day=` le jour de l'événement quand ses données le disent, sinon `/agenda` (rappel d'une tâche compris) ; `/lists/<noteId>` pour une note partagée (seule page d'une note dans la PWA, décision 0065) ; `/wishlist` pour une envie mise de côté, remise ou retirée. Serveur B : `/wishlist/<wishId>` pour une envie ajoutée ou modifiée, `/wishlist` supprimée ; `/dates/<outingId>` pour un date, `/dates` supprimé ; `/agenda?day=` le jour d'un événement ou d'une tâche, modifiés ou supprimés compris ; `/lists/<noteId>` pour une liste ou une note, `/lists` supprimée ; `/lists/groceries/MINE` pour les courses, le « Chez moi » de qui est prévenu, `/lists/groceries/MINE/aisles` pour les rayons (`notification-paths.ts`, décision 0087). Le service worker ouvre `path` (`notificationUrlOf` n'accepte qu'une route de l'app), sinon l'onglet du genre.
- Source : décision 0080. Validée par : Thomas De Sousa, 2026-12-10 (« allez go »).

## Les réglages

### R18. Je coupe une catégorie dans « Nous »

Dans « Nous », la carte « Notifications », partie « Me prévenir quand ton âme sœur… », a un interrupteur par catégorie de R12 ([décision 0082](../../decisions/messaging/0082-bouton-urgence.md) : une seule carte avec « Sur ce téléphone » et le bouton Urgence). Une catégorie coupée ne me prévient plus, sur aucun de mes téléphones ; l'autre n'en sait rien. Tout est allumé au départ. L'invitation photo du jour, le rappel d'une tâche et l'urgence (R20) ne dépendent pas de ces interrupteurs.

- Dans le code : `NotificationCategoryEnum` ; table `messaging_notification_preference` (pas de ligne vaut allumée) ; `GET /notification-preferences` (`ListNotificationPreferencesUseCase`, `notificationSettingsOf`) et `PUT /notification-preferences/:category` corps `{ enabled }` (`SetNotificationPreferenceUseCase`, idempotent), seulement pour qui appelle ; le relais lit en une requête les catégories coupées des couples du lot (`findSwitchedOffOfCouples`) et `deliveriesOf` écarte les téléphones de qui l'a coupée. Dans la PWA, la page « Nous » lit les six catégories avec le reste (`loadNotificationPreferences`) et les donne à la carte « Notifications » (`NotificationsCardContainer`, module web `messaging`), qui les pose après « Sur ce téléphone », sous « Me prévenir quand ton âme sœur… » (`NotificationPreferencesContainer`) : une ligne par catégorie, dans l'ordre de l'API, avec son emoji et son nom, sans phrase d'aide (`presentNotificationPreferencesCard`), puis « Jamais rien de ce que ton âme sœur garde pour soi. » ; un toucher sur la ligne bascule l'interrupteur tout de suite, puis une server action revalide la catégorie et `enabled` et appelle l'API (`SetNotificationPreferenceUseCase`) ; un refus remet l'interrupteur et s'affiche en toast. Une lecture refusée ne vide que la carte, avec « Réessayer ».
- Source : décision 0080 (« mettre dans quelle caté tu veux être notif »). Validée par : Thomas De Sousa, 2026-12-10 (« allez go »).

## L'urgence

### R19. Le bouton Urgence fait vibrer le téléphone de l'autre

Je touche « Urgence » en bas de la carte « Notifications » de « Nous » : tous les téléphones abonnés de mon âme sœur reçoivent aussitôt « Urgence : Votre âme sœur a besoin de vous. » Sur Android, le téléphone vibre longuement et la notification reste affichée jusqu'au toucher ; sur iPhone, elle vibre comme une autre notification, et rien ne passe en silencieux ou en mode Concentration. Toucher la notification ouvre l'onglet Messages. Je vois « Urgence envoyée » et le nombre de téléphones atteints, ou qu'aucun téléphone de l'autre n'est abonné. L'urgence n'entre pas dans le fil.

- Dans le code : `SendUrgentAlertUseCase` ([décision 0083](../../decisions/messaging/0083-modele-de-l-urgence.md)), sans outbox ni écriture en base ; `urgentAlertOf` (`domain/models/urgent-alert.ts`) fait la notification `URGENT_ALERT` sans catégorie, `title` et `detail` `null`, `path` `/messages`, pour tous les téléphones du couple sauf ceux de qui l'envoie (`excludedPartnerId`) ; `PushNotificationService.sendNow` lit les abonnements du couple d'une requête, envoie tout de suite, oublie les abonnements `GONE` et rend le nombre d'envois `DELIVERED` (`deliveredCountOf`), que la vue rend en `deliveredCount` (`toUrgentAlertView`) ; 0 quand aucun téléphone de l'autre n'est abonné ou atteint. Route `POST /urgent-alerts` (`URGENT_ALERT_SEND`, sans corps, `200` `{ deliveredCount }`, `SendUrgentAlertController`). La charge Web Push est celle des autres genres (`pushPayloadOf`), avec l'urgence `high` de toutes les notifications. Dans la PWA, le service worker compose « Urgence », précédé d'une alarme, et « Votre âme sœur a besoin de vous. » (`notification.URGENT_ALERT` de `messaging/push.json`) et ajoute, pour ce genre seul, `pushAlarmOf` (`apps/couple/web/src/app/sw-push-alarm.ts`) : `vibrate` `URGENT_ALERT_VIBRATION`, `requireInteraction: true`, `renotify: true`, et un `tag` qui finit par l'instant de réception (`pushTagOf`) ; un toucher ouvre `/messages`. Dans « Nous », le bouton « Urgence » en bas de la carte « Notifications » (`UrgentAlertContainer`, module web `messaging`) part d'un toucher, sans confirmation, par la server action `messaging-urgent-alert-send` (`SendUrgentAlertUseCase` du client, `POST /urgent-alerts`) ; pendant l'envoi, il montre un `Spinner` et ne répond plus ; puis le toast « Urgence envoyée » dit « Partie vers N téléphone(s) de ton âme sœur. », ou qu'aucun téléphone n'est abonné quand `deliveredCount` vaut 0 (`urgentAlertDeliveryKeyOf`).
- Source : [décision 0082](../../decisions/messaging/0082-bouton-urgence.md). Validée par : Thomas De Sousa, 2026-12-10 (« c'est good je valide »).

### R20. Une urgence toutes les dix secondes, même catégories coupées

Après une urgence, je dois attendre dix secondes, sur tous mes téléphones, avant d'en envoyer une autre ; le bouton montre le décompte. L'urgence passe même si l'autre a coupé toutes ses catégories (R18) : c'est un appel, pas un geste sur le commun.

- Dans le code : le port `UrgentAlertLimiter.admit(coupleId, partnerId, now)` garde l'instant de la dernière urgence admise de chaque partenaire et le remplace dans le même pas synchrone (`InMemoryUrgentAlertLimiter` de l'API, une seule instance, un redémarrage l'oublie) ; `ensureUrgentAlertAdmitted` (`domain/models/urgent-alert.ts`) refuse avant `URGENT_ALERT_MIN_INTERVAL_MS` (10 secondes, `limits` du shared kernel du couple) par `URGENT_ALERT_TOO_SOON`, avec `context.secondsLeft` (`urgentAlertSecondsLeft`, secondes entières arrondies au-dessus : 1 à 9 999 ms, 10 tout de suite). Une urgence refusée n'est pas gardée. `sendNow` ne lit aucun réglage (`deliveriesOf` sans catégorie coupée). Dans la PWA, après un envoi, le bouton passe en sourdine, « Envoyée · encore N s », et compte `URGENT_ALERT_MIN_INTERVAL_MS` à rebours, une seconde à la fois (`useUrgentAlert`, `presentUrgentAlertButton`) ; un refus `URGENT_ALERT_TOO_SOON` (depuis mon autre téléphone) reprend le décompte des secondes que l'API donne (`urgentAlertSecondsLeftOf`), sans toast d'erreur ; tout autre refus s'affiche en toast par `describeApiResultError`.
- Source : décision 0082 (« mets 10 sec d'intervalle entre chaque appui »). Validée par : Thomas De Sousa, 2026-12-10.

## Cas et exceptions

| Situation | Ce qui s'applique |
|---|---|
| L'autre ajoute puis supprime la même chose en moins de deux minutes | Deux notifications, sauf pour les courses, regroupées (R16) |
| L'autre rend privée une chose commune | Aucune notification (R13) |
| L'autre partage une chose privée | « Ajouté », comme une création (R12) |
| Un produit manque puis revient « on l'a » avant la fin du regroupement | Il n'est pas compté (R16) |
| Aucun téléphone abonné, ou notifications coupées sur le téléphone | Rien n'est envoyé, rien n'est gardé pour plus tard (R11) ; une urgence le dit à qui l'envoie (R19) |
| Deux urgences à moins de dix secondes, même depuis mes deux téléphones | La seconde est refusée, `429` `URGENT_ALERT_TOO_SOON` avec `context.secondsLeft` (R20) |
| Un téléphone de l'autre refuse l'urgence (`404`, `410`, délai, `5xx`) | Il ne compte pas dans `deliveredCount` ; `404` et `410` font oublier l'abonnement ; l'urgence n'est pas rejouée (R11, R19) |
