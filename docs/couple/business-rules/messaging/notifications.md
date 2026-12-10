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
| Courses | « Chez nous » : un produit qui manque ou qu'on a ; un produit ou un rayon ajouté, modifié ou supprimé |
| Listes et notes | une liste ou une note commune créée, partagée ou supprimée ; de l'écriture dans une liste ou une note commune |

- Source : [décision 0080](../../decisions/messaging/0080-prevenu-de-ce-que-fait-l-autre.md). Validée par : Thomas De Sousa, 2026-12-10 (« allez go »).

### R13. Jamais ce qui est secret

Je ne suis jamais prévenu de ce que l'autre garde pour soi :

- ses idées de cadeau ;
- ce qu'il ou elle met de côté dans ma liste d'envies ;
- ses dates, listes, notes, événements et tâches privés ;
- son « Chez moi ».

Une chose qui devient privée ne prévient pas, comme si elle disparaissait.

- Source : décision 0080, [règles des envies](../wishlist/rules.md). Validée par : Thomas De Sousa, 2026-12-10 (« allez go »).

### R14. Jamais mes propres gestes

Ce que je fais ne me prévient pas, même depuis mon autre téléphone.

- Dans le code (serveur A) : chaque règle de `pushNotificationsOf` vise l'autre partenaire que l'auteur de l'événement (`toPartner`, `excludedPartnerId` = `user_id` de l'événement) ; seuls l'invitation photo (`toBoth`) et le rappel d'une tâche (`recipientId`) font autrement.
- Source : décision 0080. Validée par : Thomas De Sousa, 2026-12-10 (« allez go »).

## Ce que dit la notification

### R15. Avec le détail

La notification dit la catégorie, ce qui s'est passé et le nom de la chose : « Nouvelle envie : Ton âme sœur a ajouté « Sac en cuir » à sa wishlist », « Événement supprimé : Ton âme sœur a supprimé « Dîner chez Léa » du samedi 12 ». Un mot flash et une photo restent sans contenu (R10).

- Dans le code (serveur A) : `PushNotification` porte `kind`, `category`, `title` (le `title` des données de l'événement, sinon `null`), `detail` (`{ day }` pour un événement de l'agenda, `{ count, names }` pour un regroupement, sinon `null`) et `path` ; la charge Web Push est `{ kind, title, detail, path }` (`pushPayloadOf`), jamais journalisée. Les règles sont dans `push-notification-notices.ts` ; les événements ne portent pas encore de titre (serveur B).
- Source : décision 0080. Validée par : Thomas De Sousa, 2026-12-10 (« allez go »).

### R16. Regroupé quand les gestes s'enchaînent

- **Courses** : les gestes de l'autre sur « Chez nous » font une seule notification, deux minutes après son dernier geste : « Chez nous a été modifiée : Ton âme sœur a ajouté 3 produits à acheter : Lait, Déodorant, Lavettes microfibre. » Trois noms au plus, puis « et N autres ».
- **Écriture** : écrire dans une note ou une liste commune fait une notification quand l'autre s'arrête d'écrire, au plus une par heure et par note : « Noël a été modifiée ».
- **Le reste** : une notification par geste.

- Dans le code (serveur A) : le mécanisme seul, aucune règle ne regroupe encore (serveur B). Une règle `digestedToPartner` fait d'un événement un geste de clé `GROCERIES:HOME` ou `NOTE:<noteId>` (+1 ou -1, un nom) ; le relais le compte dans la table `messaging_notification_digest` pour l'autre partenaire (`NotificationDigestService.collect`), puis envoie le regroupement `NOTIFICATION_DIGEST_QUIET_MS` (2 minutes) après le dernier geste, avec `detail` `{ count, names }` (trois noms au plus), et le vide (`release`, `flushOf`) ; une note ne repart pas avant `NOTE_WRITING_NOTIFICATION_MIN_INTERVAL_MS` (1 heure) après son dernier envoi ; un produit retrouvé avant l'envoi retire son nom et son compte, un compte à zéro n'envoie rien.
- Source : décision 0080. Validée par : Thomas De Sousa, 2026-12-10 (« allez go »).

### R17. Toucher la notification ouvre la chose

Je touche la notification : l'app ouvre l'envie, le date, le jour de l'agenda, la liste, la note ou « Chez nous ». Une chose supprimée ouvre son onglet.

- Dans le code (serveur A) : `path` est une route de `WebRouterEnum` (`notification-paths.ts`) : `/messages` pour un mot, une photo et l'invitation ; `/agenda?day=` le jour de l'événement quand ses données le disent, sinon `/agenda` (rappel d'une tâche compris) ; `/lists/<noteId>` pour une note partagée (seule page d'une note dans la PWA, décision 0065) ; `/wishlist` pour une envie mise de côté, remise ou retirée. Le service worker ouvre encore l'écran de son genre jusqu'au lot de l'écran.
- Source : décision 0080. Validée par : Thomas De Sousa, 2026-12-10 (« allez go »).

## Les réglages

### R18. Je coupe une catégorie dans « Nous »

Dans « Nous », la carte « Me prévenir quand ton âme sœur… » a un interrupteur par catégorie de R12. Une catégorie coupée ne me prévient plus, sur aucun de mes téléphones ; l'autre n'en sait rien. Tout est allumé au départ. L'invitation photo du jour et le rappel d'une tâche ne dépendent pas de ces interrupteurs.

- Dans le code (serveur A) : `NotificationCategoryEnum` ; table `messaging_notification_preference` (pas de ligne vaut allumée) ; `GET /notification-preferences` (`ListNotificationPreferencesUseCase`, `notificationSettingsOf`) et `PUT /notification-preferences/:category` corps `{ enabled }` (`SetNotificationPreferenceUseCase`, idempotent), seulement pour qui appelle ; le relais lit en une requête les catégories coupées des couples du lot (`findSwitchedOffOfCouples`) et `deliveriesOf` écarte les téléphones de qui l'a coupée. La carte de « Nous » arrive avec le lot de l'écran.
- Source : décision 0080 (« mettre dans quelle caté tu veux être notif »). Validée par : Thomas De Sousa, 2026-12-10 (« allez go »).

## Cas et exceptions

| Situation | Ce qui s'applique |
|---|---|
| L'autre ajoute puis supprime la même chose en moins de deux minutes | Deux notifications, sauf pour les courses, regroupées (R16) |
| L'autre rend privée une chose commune | Aucune notification (R13) |
| L'autre partage une chose privée | « Ajouté », comme une création (R12) |
| Un produit manque puis revient « on l'a » avant la fin du regroupement | Il n'est pas compté (R16) |
| Aucun téléphone abonné, ou notifications coupées sur le téléphone | Rien n'est envoyé, rien n'est gardé pour plus tard (R11) |
