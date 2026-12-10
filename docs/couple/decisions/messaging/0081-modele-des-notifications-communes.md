---
nature: technique
status: acceptée
date: 2026-12-10
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-10
validated-on: 2026-12-10
supersedes:
superseded-by:
premortem:
---

# 0081: Les notifications communes, des événements dans chaque outbox, un relais qui regroupe et des réglages du compte

## Contexte

La [décision 0080](0080-prevenu-de-ce-que-fait-l-autre.md) et les [règles des notifications](../../business-rules/messaging/notifications.md) R12 à R18 demandent :

- d'être prévenu de chaque geste de l'autre sur ce qui est commun ;
- avec le nom de la chose ;
- regroupé pour les courses et l'écriture ;
- coupable par catégorie, pour le compte.

Aujourd'hui, le relais de l'outbox du contexte `messaging` ([décision 0051](0051-relais-des-notifications.md)) fonctionne ainsi :

- il lit quatre outbox : `note_event`, `agenda_event`, `messaging_event` et `wishlist_event` (`outbox-event-prisma.query.ts`) ;
- il fait d'un événement une notification par la table `pushNotificationsOf` (`push-notification-plan.ts`) ;
- il l'envoie aussitôt, avec une charge qui ne porte que le genre de la notification, plus le titre pour le rappel d'une tâche.

Les écarts avec les règles sont les suivants :

- `outing_event` existe mais n'est pas lu ;
- les courses n'ont pas d'outbox ;
- beaucoup de gestes ne publient aucun événement : modifier ou supprimer un événement de l'agenda, les tâches, cocher, « On l'a fait », écrire dans une note.

## Décision

- **Chaque contexte publie ses gestes communs** dans sa propre outbox, dans la transaction du geste, avec un événement par geste de R12 (`<contexte>.<agrégat>.<verbe>`, [décision 0004](../0004-noms-evenements-litteral.md)). Les données de l'événement portent :
  - ce que la notification doit dire : le titre ou le nom, le jour d'un événement ;
  - ce qui décide de l'envoyer : la visibilité, la liste `HOME` ou `MINE`.

  Les événements nouveaux, par contexte :
  - agenda : événement modifié et supprimé ; tâche créée, modifiée, supprimée et cochée ;
  - wishlist : le titre ajouté aux événements d'envie existants ;
  - outings : « On l'a fait », souvenir modifié, photo ajoutée ;
  - notes : écriture enregistrée (`notes.note.written`), publiée par `SaveNoteDocumentUseCase` avec le partenaire dont la connexion a écrit ;
  - groceries : nouvelle table `grocery_event`, avec produit manquant, retrouvé, créé, modifié et supprimé, et rayon créé, renommé, déplacé et supprimé.

  Un geste sur une chose privée ne publie pas d'événement qui notifie. L'événement le dit par sa visibilité, et la table du relais l'écarte (R13).
- **Le relais lit six outbox** : les quatre d'aujourd'hui, plus `outing_event` et `grocery_event`.
- **`pushNotificationsOf` reste la seule table** de l'événement vers la notification. Chaque règle donne :
  - le genre (de nouvelles valeurs de `PushNotificationKindEnum`, une par geste) ;
  - la catégorie (`NotificationCategoryEnum` : `MESSAGES`, `AGENDA`, `WISHLIST`, `OUTINGS`, `GROCERIES`, `NOTES`) ;
  - le destinataire : toujours l'autre que l'auteur (R14), sauf l'invitation photo et le rappel d'une tâche, sans catégorie ;
  - le détail : titre, nombre, noms ;
  - l'adresse à ouvrir dans la PWA (R17), une route de `WebRouterEnum`.
- **La charge Web Push porte le détail** : `{ kind, title, detail, path }`. Elle est chiffrée de bout en bout par Web Push, et jamais journalisée (`core.md` règle 33). Le service worker compose la phrase française à partir du genre et du détail (`push.json`), et ouvre `path` au toucher.
- **Le regroupement** (R16) se fait par une table `messaging_notification_digest` : couple, destinataire, clé (`GROCERIES:HOME`, `NOTE:<noteId>`), compte, trois premiers noms, dernier geste, dernier envoi.
  - Le relais ajoute à cette table les notifications des courses et de l'écriture, au lieu de les envoyer.
  - À chaque tic, le relais envoie les regroupements dont le dernier geste date de plus de 2 minutes, puis les vide.
  - Une note n'est renvoyée qu'une heure après son dernier envoi.
  - Un produit retrouvé « on l'a » avant l'envoi retire son nom et son compte.
- **Les réglages du compte** (R18) sont dans la table `messaging_notification_preference` : couple, partenaire, catégorie, allumée. Pas de ligne vaut allumée, donc tout est allumé au départ sans migration de données.
  - Les routes `GET /notification-preferences` et `PUT /notification-preferences/:category` (corps `{ enabled }`) ne touchent qu'aux réglages de qui appelle.
  - Le relais lit les réglages des destinataires en une requête par tic, et n'envoie pas une catégorie coupée. Elle n'est pas gardée pour plus tard.
- **Côté PWA** :
  - la carte « Me prévenir quand ton âme sœur… » dans « Nous », module web `messaging` ;
  - les phrases de chaque genre ;
  - l'ouverture de `path` au toucher.
- **Lots** :
  - serveur A : catégories, réglages, charge, regroupement, lecture des six outbox ;
  - serveur B : les événements de chaque contexte ;
  - client ;
  - écran ;
  - release.

## Alternatives écartées

- **Un service de notification appelé par chaque use case** : un appel réseau dans la transaction, et la livraison perdue si l'envoi échoue. L'outbox garde la livraison après le commit (décision 0021).
- **Le regroupement dans le téléphone** (remplacer la notification par sa clé `tag`) : iOS n'en garde qu'une, sans compte ni noms, et chaque geste réveille quand même le téléphone.
- **Les réglages dans le téléphone** : le propriétaire veut un réglage du compte, et le relais doit savoir à qui ne pas envoyer.
- **Notifier les courses depuis le signal en direct** (décision 0078) : ce signal ne vit que pendant qu'une liste est ouverte.

## Conséquences

- Migrations : `grocery_event`, `messaging_notification_digest` et `messaging_notification_preference`.
- `scripts/check-event-names.mjs` reçoit les nouveaux noms.
- Le glossaire des messages gagne la catégorie, le regroupement et le réglage.
- R10 des messages : la charge ne porte plus seulement le genre.
- Aucune variable d'environnement : les délais de 2 minutes et d'une heure sont des constantes du domaine (R16).

## Risques

- **L'écriture d'une note.** Hocuspocus enregistre le document sans dire qui l'a changé en dernier quand deux personnes écrivent en même temps. L'événement prend le partenaire de la connexion qui a déclenché l'enregistrement. Si les deux écrivent en même temps, une notification peut manquer.
- **Le détail sur l'écran verrouillé.** Chaque téléphone peut le masquer dans ses réglages.
- **La charge du relais.** Six requêtes par tic au lieu de quatre, sur des tables presque vides : négligeable pour deux personnes.
