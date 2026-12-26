# Règles de l'agenda

Ce que le couple veut que l'app impose à l'agenda. À lire avant de toucher au contexte `agenda` ou à l'écran de l'agenda.

## À la création

### R1. Un événement appartient au couple et à celui qui le crée

Je crée un événement : il est à notre couple, et j'en suis l'auteur.

- Dans le code : `CreateCalendarEventUseCase`, `CalendarEvent.create`. Depuis la [décision 0056](../../decisions/agenda/0056-pour-qui-et-etiquettes.md), la couleur vient de l'étiquette (R13), plus de l'auteur.
- Source : [décision 0046](../../decisions/agenda/0046-regles-de-l-agenda.md), [décision 0018](../../decisions/0018-portee-par-couple-et-proprietaire.md). Validée par : Thomas De Sousa, 2026-11-24.

### R2. Un événement a un titre

Je donne toujours un titre à un événement ; les espaces autour ne comptent pas, un titre vide est refusé. Il fait 120 signes au plus, comme le titre d'une note.

- Dans le code : `CalendarEventTitle.create`, `CALENDAR_EVENT_TITLE_MAX_LENGTH` (`@cocooning/couple-shared-kernel/limits`).
- Source : décision 0046. Validée par : Thomas De Sousa, 2026-11-24.

### R3. Un événement est partagé à sa création

Mon nouvel événement est tout de suite visible et modifiable par mon âme sœur, sauf si je coche « rien que pour moi ».

- Dans le code : `CalendarEvent.create`, visibilité `SHARED`, ou `PRIVATE` reçue à la création.
- Source : décision 0046. Validée par : Thomas De Sousa, 2026-11-24.

### R4. Les événements demandent un couple formé

Tant que nous ne sommes pas en couple dans l'app, je n'ai pas d'agenda.

- Dans le code : `AgendaCoupleGuardService` et `PairedCoupleProvider` (décision 0041), refus `CALENDAR_EVENT_COUPLE_NOT_PAIRED`.
- Source : décision 0046, [décision 0041](../../decisions/0041-couple-de-la-requete.md). Validée par : Thomas De Sousa, 2026-11-24.

## Le moment

### R5. Un jour, et le reste est facultatif

Un événement commence un jour. Je peux ajouter un dernier jour (« jusqu'au ») pour un week-end ou un voyage : il vient après le premier. Sans heure, l'événement dure toute la journée ; je peux ajouter une heure de début, puis une heure de fin, qui vient après le début quand l'événement tient en un jour. Les heures sont celles de Paris.

- Dans le code : `CalendarEventMoment.create`, jours et heures de Paris gardés tels quels ([décision 0047](../../decisions/agenda/0047-moments-de-l-agenda-en-heure-de-paris.md)).
- Source : décision 0046. Validée par : Thomas De Sousa, 2026-11-24.

### R6. Une description facultative

J'ajoute si je veux quelques lignes de texte simple sous l'événement, 2 000 signes au plus.

- Dans le code : `CalendarEventDescription.create`, `CALENDAR_EVENT_DESCRIPTION_MAX_LENGTH` (`@cocooning/couple-shared-kernel/limits`).
- Source : décision 0046 ; la limite de 2 000 signes, proposée par Claude, est acceptée par le propriétaire (« go », 2026-11-24). Validée par : Thomas De Sousa, 2026-11-24.

## Visibilité

### R7. Un événement « rien que pour moi » n'existe que pour son auteur

Mon événement privé n'apparaît pas chez l'autre, ni dans la journée ni dans la grille du mois, et l'app ne lui dit même pas qu'il existe.

- Dans le code : `CalendarEventRepository.findVisibleById` et `findVisibleOverlapping` filtrent par la requête ; `CalendarEventPreconditionService.loadVisibleCalendarEvent` refuse `CALENDAR_EVENT_NOT_FOUND` (`core.md` règle 27). La PWA ne dessine dans le mois que les événements que l'API lui rend (`presentWeekEvents`) ; mon événement privé y est un contour au lieu d'un fond ([décision 0084](../../decisions/frontend/0084-agenda-mois-plein-ecran.md)), et sa carte porte la pastille « Rien que pour moi » (`presentAudiencePill`, `apps/couple/web/src/modules/agenda/`).
- Source : décision 0046. Validée par : Thomas De Sousa, 2026-11-24.

### R8. Seul l'auteur change la visibilité

Je rends privé ou je partage mon événement ; l'autre ne peut pas cacher mon événement à moi-même.

- Dans le code : `ShareCalendarEventUseCase`, `MakeCalendarEventPrivateUseCase`, `CalendarEventAccessValidator.ensureOwner` (`CALENDAR_EVENT_RESERVED_TO_OWNER`).
- Source : décision 0046. Validée par : Thomas De Sousa, 2026-11-24.

## Modification et suppression

### R9. Les deux modifient et suppriment un événement partagé

Nous modifions ou supprimons tous les deux n'importe quel événement partagé ; il disparaît pour nous deux. Un événement privé ne se modifie et ne se supprime que par son auteur, le seul à le voir.

- Dans le code : `EditCalendarEventUseCase`, `DeleteCalendarEventUseCase`, `CalendarEvent.edit`, `CalendarEvent.delete` (suppression douce, `core-backend.md` règle 13) ; un événement privé n'est chargé que pour son auteur (R7).
- Source : décision 0046. Validée par : Thomas De Sousa, 2026-11-24.

## Notification

### R10. Un événement qui devient visible pour l'autre le notifie

Je crée un événement partagé, ou je partage un événement privé : le téléphone de l'autre affiche « Nouvel événement : Ton âme sœur a ajouté « Dîner chez Léa » du samedi 12 ». Le modifier ou le supprimer le prévient aussi ([règles des notifications](../messaging/notifications.md), R12, décision 0080). Un événement « rien que pour moi » ne notifie personne.

- Dans le code : le relais de l'outbox du contexte `messaging` lit `agenda_event` ; `pushNotificationsOf` (`messaging/domain/models/push-notification-rules-agenda.ts`) fait d'un `CalendarEventCreatedEvent` de visibilité `SHARED` ou d'un `CalendarEventSharedEvent` un `CALENDAR_EVENT_ADDED` pour l'autre partenaire seulement, avec le titre et le jour que porte l'événement (`CalendarEventFactData`), et d'un événement commun modifié ou supprimé `CALENDAR_EVENT_EDITED` ou `CALENDAR_EVENT_DELETED` ; un événement `PRIVATE` ne notifie personne ([décision 0051](../../decisions/messaging/0051-relais-des-notifications.md)). Dans la PWA, le service worker affiche la phrase du genre (`pushNotificationOf`, `apps/couple/web/src/app/sw-push-notification.ts`) ; un toucher ouvre l'agenda sur le jour de l'événement.
- Source : [décision 0050](../../decisions/messaging/0050-regles-des-messages.md), [décision 0080](../../decisions/messaging/0080-prevenu-de-ce-que-fait-l-autre.md). Validée par : Thomas De Sousa, 2026-11-24 et 2026-12-10.

## Pour qui et étiquettes

### R11. Un événement dit pour qui il est

À la création ou en le modifiant, je dis si l'événement est pour moi, pour toi ou pour nous deux. Chez l'autre, « pour moi » s'affiche « Toi » et inversement. Un événement « rien que pour moi » est forcément pour moi.

- Dans le code : `CalendarEventAudienceEnum` (`OWNER`, `PARTNER`, `BOTH`, relatif à l'auteur), `CalendarEvent.create`, `edit` et `makePrivate`, `CalendarEventAudienceValidator.ensureFits` ; refus `CALENDAR_EVENT_AUDIENCE_INVALID` pour un événement privé qui n'est pas pour son auteur, y compris pour rendre privé un événement partagé ; partager garde l'audience. La PWA traduit en « Moi », « Toi », « Nous deux » selon qui regarde (`toViewerAudience`, pastille de `presentAudiencePill`), et les fait choisir dans la feuille de l'événement.
- Source : [décision 0056](../../decisions/agenda/0056-pour-qui-et-etiquettes.md). Validée par : Thomas De Sousa, 2026-11-25.

### R12. Les étiquettes sont communes au couple

Nous avons une seule liste d'étiquettes, chacune un nom de 1 à 30 signes et une couleur parmi huit. Nous les créons, renommons, recolorons et supprimons tous les deux, 20 au plus.

- Dans le code : agrégat `CalendarLabel`, `CalendarLabelName`, `LabelColorEnum`, `ListCalendarLabelsUseCase`, `CreateCalendarLabelUseCase`, `EditCalendarLabelUseCase`, `DeleteCalendarLabelUseCase` ; refus `CALENDAR_LABEL_LIMIT_REACHED` au-delà de `CALENDAR_LABEL_MAX_COUNT` (`CalendarLabelPreconditionService.ensureLabelRoomLeft`), sans verrou : deux créations au même instant peuvent dépasser la borne. Dans la PWA, une étiquette se crée depuis la feuille d'un événement (« + Nouvelle », `CalendarLabelSheetContainer`, `apps/couple/web/src/modules/agenda/`).
- Source : décision 0056. Validée par : Thomas De Sousa, 2026-11-25.

### R13. Une étiquette colore un événement

Je mets une étiquette, ou aucune, sur un événement ; il prend sa couleur dans la liste du jour et dans la grille du mois. Un événement sans étiquette reste neutre.

- Dans le code : `labelId` de `CalendarEvent` (dans `createCalendarEventDetails`), `CalendarLabelPreconditionService.ensureLabelUsable` dans `CreateCalendarEventUseCase` et `EditCalendarEventUseCase` ; refus `CALENDAR_LABEL_NOT_FOUND` pour une étiquette d'un autre couple, inconnue ou supprimée. La PWA lit les étiquettes avec les événements et colore la barre de la carte et la ligne du mois par `presentEventLabel` (tokens `bg-label-*`, [décision 0057](../../decisions/frontend/0057-ecran-pour-qui-et-etiquettes.md), [décision 0084](../../decisions/frontend/0084-agenda-mois-plein-ecran.md)) ; sans étiquette, ou avec une étiquette supprimée depuis la lecture, l'événement est neutre, « Sans étiquette ».
- Source : décision 0056. Validée par : Thomas De Sousa, 2026-11-25.

### R14. Supprimer une étiquette garde ses événements

Je supprime l'étiquette « Sport » : les événements qui la portaient restent, sans étiquette.

- Dans le code : `DeleteCalendarLabelUseCase` retire l'étiquette des événements du couple dans la même transaction, par `CalendarEventRepository.clearLabel`.
- Source : décision 0056. Validée par : Thomas De Sousa, 2026-11-25.

## Tâches

### R15. Une tâche se répète tous les N jours

Une tâche a un titre, qui la fait (« Moi », « Toi » ou « Nous deux »), un écart de 1 à 365 jours, un jour de départ (« À partir du ») et, si je veux, un dernier jour (« Jusqu'au »). Elle tombe le jour de départ puis tous les N jours.

- Dans le code : agrégat `CalendarTask`, `createCalendarTaskDetails` (`CalendarTaskTitle`, `CalendarTaskRecurrence`), `CreateCalendarTaskUseCase` ; les fois sont calculées par `isOccurrence` (`domain/services/calendar-task-occurrences.ts`), jamais stockées ; refus `CALENDAR_TASK_TITLE_INVALID`, `CALENDAR_TASK_INTERVAL_INVALID` (hors de `CALENDAR_TASK_INTERVAL_MIN_DAYS` à `CALENDAR_TASK_INTERVAL_MAX_DAYS`), `CALENDAR_TASK_DAYS_INVALID`, `CALENDAR_TASK_REMINDER_INVALID`.
- Côté PWA : `createCalendarTaskFormSchema(t)` vérifie le titre, l'écart (tapé en texte, de 1 à 365), « À partir du » et « Jusqu'au » (le même jour accepté) et l'heure du rappel quand il est allumé, comme l'API ; `CreateCalendarTaskUseCase` envoie « Qui la fait » relatif à l'auteur. Les fois se calculent sur le téléphone par `isOccurrence` et `followingDayOf`, réécrites dans `packages/couple/client-business-logic/src/agenda/domain/models/calendar-task-occurrences.ts` sur le même calcul de jours que l'API (`addDays`, `daysBetween` de `@cocooning/shared-kernel/utils`) ; `nextOccurrences` donne les prochaines fois de la feuille.
- Écran : « + » ouvre la feuille de l'agenda sur « Événement », et « Tâche » en haut de la feuille la change en « Nouvelle tâche » le jour choisi : « Titre », « Qui la fait », « Se répète » en pas à pas de « Tous les jours » à « Tous les 365 jours », « À partir du » (le jour choisi), « Jusqu'au » (« Sans fin » par défaut), puis « Prochaines fois : jeudi 10, samedi 12, lundi 14 décembre… » (`CalendarTaskSheetContainer`, `presentNextOccurrences`, `apps/couple/web/src/modules/agenda/`).
- Source : [décision 0075](../../decisions/agenda/0075-taches-qui-se-repetent.md) ; propriétaire, 2026-12-08 (maquette `Agenda-taches`, « ca me va »). Validée par : Thomas De Sousa, 2026-12-08.

### R16. Une tâche se voit le jour où elle tombe

Sous les événements du jour, « À faire » montre les tâches du jour et combien sont cochées (« 1 sur 2 »). Dans le calendrier du mois, un petit rond vide marque les jours où tombe une tâche, à côté du numéro du jour.

- Dans le code : `ListCalendarTasksUseCase` rend les tâches visibles et leurs coches des `CALENDAR_TASK_COMPLETION_WINDOW_DAYS` derniers jours (`toCalendarTaskView`).
- Côté PWA : `presentDayTasks(tasks, day, today, viewerId)` rend les tâches du jour, « N sur M » (`doneCount`, `totalCount`) et, pour chacune, qui la fait vu par qui regarde ; `presentTaskDays(tasks, from, to)` les jours du mois où tombe une tâche, jusqu'à leur « Jusqu'au ».
- Écran : dans la feuille du jour choisi, sous ses événements, « À faire » et « 1 sur 2 », une carte par tâche : sa case ronde, son titre, « Qui la fait » en pastille comme un événement et « Tous les 2 jours · 20:00 » ; rien sans tâche. Dans le mois, un petit rond vide à la couleur d'accent suit le numéro du jour (`AgendaDayTasksView`, `AgendaGridDayCell`, `presentAgendaDayTasks`, [décision 0084](../../decisions/frontend/0084-agenda-mois-plein-ecran.md)).
- Source : [décision 0075](../../decisions/agenda/0075-taches-qui-se-repetent.md) ; propriétaire, 2026-12-08 (maquette `Agenda-taches`, « ca me va »). Validée par : Thomas De Sousa, 2026-12-08.

### R17. Cocher une tâche

Chacun de nous deux coche ou décoche une tâche qu'il voit, quelle que soit la personne qui doit la faire ; la tâche dit qui l'a cochée et à quelle heure (« Fait par toi à 8:12 »).

- Dans le code : `CheckCalendarTaskUseCase`, `UncheckCalendarTaskUseCase`, `CalendarTask.check` et `uncheck`, entité `CalendarTaskCompletion` (`doneBy`, `recordedAt`) ; cocher une fois déjà cochée ou décocher une fois pas cochée ne change rien.
- Côté PWA : `CheckCalendarTaskUseCase` et `UncheckCalendarTaskUseCase` (`ApiCalendarTasksGateway`) ; chaque tâche faite de « À faire » porte sa coche : la fois à décocher, `doneBy` (`ME` ou `YOU` pour qui regarde) et l'heure de Paris de la coche (`doneAt`).
- Écran : toucher la case coche la fois du jour ou décoche une fois cochée ; une tâche cochée est barrée et dit « Fait par toi à 8:12 » ou « Fait par moi à 8:12 ». Une fois à venir ne se coche pas (case grisée). La page est relue après chaque coche (`useCalendarTaskChecks`).
- Source : [décision 0075](../../decisions/agenda/0075-taches-qui-se-repetent.md) ; propriétaire, 2026-12-08 (maquette `Agenda-taches`, « ca me va »). Validée par : Thomas De Sousa, 2026-12-08.

### R18. Une tâche pas cochée attend la fois suivante

Une fois passée sans coche reste dans « À faire » avec « Prévue hier » (ou « Prévue lundi ») jusqu'à la fois suivante, puis laisse la place : les oublis ne s'empilent pas. La cocher demande « faite quand ? » :

- **le jour prévu** : on avait juste oublié de cocher, les fois suivantes ne bougent pas ;
- **aujourd'hui** : on avait vraiment oublié, les fois suivantes repartent d'aujourd'hui, à N jours d'écart.

Exemple, une tâche tous les 3 jours prévue le lundi 7 :

| Ce qu'on répond | Les fois suivantes |
|---|---|
| Cochée le lundi 7 | jeudi 10, dimanche 13, mercredi 16 |
| « Le jour prévu », le mardi 8 | jeudi 10, dimanche 13, mercredi 16 |
| « Aujourd'hui », le mardi 8 | vendredi 11, lundi 14, jeudi 17 |
| « Aujourd'hui », le mercredi 9 | samedi 12, mardi 15, vendredi 18 |

- Dans le code : `CalendarTaskCompletionValidator.ensureCheckable` (`CALENDAR_TASK_OCCURRENCE_INVALID`, `CALENDAR_TASK_NOT_DUE`, `CALENDAR_TASK_OCCURRENCE_PASSED` une fois la fois suivante venue, `CALENDAR_TASK_DONE_DAY_INVALID`) ; « aujourd'hui » (jour de Paris, `parisDayOf`) après le jour prévu pose `anchorOn` sur aujourd'hui et range la coche sous aujourd'hui, la fois du jour qu'il vient de faire (`recordCompletion`, `CalendarTaskRecurrence.restartOn`) : la fois en retard tombe avant le nouveau départ et n'existe plus, aucune coche n'est gardée pour elle, et le rappel du jour ne sonne pas ; recocher aujourd'hui ne change rien, la fois en retard est refusée (`CALENDAR_TASK_OCCURRENCE_INVALID`). Une série déjà finie ne repart pas : sa coche reste sous le jour prévu. Décocher la coche du jour ne ramène pas `anchorOn`.
- Côté PWA : `isCheckable` et `recurrenceAfterCheck` suivent `ensureCheckable` et le rattrapage de l'API ; le jour d'aujourd'hui, `presentDayTasks` montre d'abord la dernière fois passée sans coche tant que la suivante n'est pas venue (`late`, `isYesterday` pour « Prévue hier »), encore faite si on l'a cochée aujourd'hui pour son jour prévu ; un rattrapage « aujourd'hui », rangé sous aujourd'hui par l'API, montre la fois du jour faite, et la ligne décoche toujours la fois de son jour. `presentCatchUp` donne les deux réponses de « faite quand ? » et la prochaine fois de chacune ; le tableau ci-dessus est dans `calendar-task-check.spec.ts` du client.
- Écran : une fois en retard vient en tête de « À faire » avec « Prévue hier » ou « Prévue lundi » en accent ; cocher une fois d'un jour passé ouvre « {titre}, faite quand ? » : « Elle était prévue hier. », « Hier, lundi 7 » (le jour prévu) ou « Aujourd'hui », puis « Aujourd'hui décale les suivantes : la prochaine passe au vendredi 11. ». Si l'autre téléphone a rattrapé avant (`CALENDAR_TASK_OCCURRENCE_INVALID`, `CALENDAR_TASK_OCCURRENCE_PASSED`), un toast le dit et l'agenda est relu (`CalendarTaskCatchUpSheetView`).
- Source : [décision 0075](../../decisions/agenda/0075-taches-qui-se-repetent.md) ; propriétaire, 2026-12-08 (maquette `Agenda-taches`, « ca me va »). Validée par : Thomas De Sousa, 2026-12-08.

### R19. Modifier une tâche change toutes les fois suivantes

Changer le titre, qui la fait, l'écart, le jour de départ ou le dernier jour vaut pour toutes les fois à venir ; changer le jour de départ décale tout le reste. Les fois déjà cochées restent. Les deux modifient et suppriment une tâche commune.

- Dans le code : `EditCalendarTaskUseCase` et `CalendarTask.edit` remplacent tout, coches gardées ; `DeleteCalendarTaskUseCase` (suppression douce) ; une tâche partagée se charge pour les deux partenaires.
- Côté PWA : `EditCalendarTaskUseCase(calendarTaskId, form, isOwner)` envoie tout le formulaire, « Qui la fait » relatif à l'auteur ; `toCalendarTaskFormInput(task)` rouvre la feuille avec « À partir du » sur `anchorOn`.
- Écran : toucher le texte d'une tâche ouvre « Modifier la tâche », le même formulaire sans « Événement » | « Tâche » ; « Enregistrer » envoie toute la tâche, « Supprimer la tâche » demande « Supprimer pour nous deux » (« Supprimer » pour une tâche rien que pour moi). Un appui long sur une tâche de « À faire » ouvre une petite feuille « Supprimer « {titre} » ? » : « Elle disparaît pour vous deux, avec ses jours cochés. » (« Elle disparaît, avec ses jours cochés. » pour une tâche rien que pour moi), puis « Supprimer pour nous deux » (« Supprimer ») et « Garder » ; l'appui long ne coche pas la case et n'ouvre pas la feuille de la tâche (`useCalendarTaskDeletion`, `CalendarTaskDeletionSheetView`, choix du propriétaire, 2026-12-09).
- Source : [décision 0075](../../decisions/agenda/0075-taches-qui-se-repetent.md) ; propriétaire, 2026-12-08 (maquette `Agenda-taches`, « ca me va »). Validée par : Thomas De Sousa, 2026-12-08.

### R20. Une tâche peut être rien que pour moi

Avec « Moi », une tâche peut être « rien que pour moi » : mon âme sœur ne la voit pas, ni dans « À faire », ni dans le calendrier, et ne reçoit pas son rappel.

- Dans le code : `CalendarTaskRepository.findVisibleById` et `findVisible` filtrent par la requête, `CALENDAR_TASK_NOT_FOUND` pour la tâche privée de l'autre ; `CalendarTaskAccessValidator` refuse `CALENDAR_TASK_AUDIENCE_INVALID` (privée sans « Moi ») et `CALENDAR_TASK_RESERVED_TO_OWNER` (l'autre qui change la visibilité).
- Côté PWA : `createCalendarTaskFormSchema(t)` refuse « Rien que pour moi » sans « Moi » (`form.audience.errors.privateNotForMe`, comme un événement) ; l'autre partenaire ne lit que les tâches partagées et les renvoie partagées.
- Écran : la ligne « Rien que pour moi » n'apparaît qu'avec « Moi », à la création et à l'auteur ; choisir « Toi » ou « Nous deux » l'éteint. Ma tâche privée porte la pastille « Rien que pour moi ».
- Source : [décision 0075](../../decisions/agenda/0075-taches-qui-se-repetent.md) ; propriétaire, 2026-12-08 (maquette `Agenda-taches`, « ca me va »). Validée par : Thomas De Sousa, 2026-12-08.

### R21. Le rappel prévient qui doit la faire

Avec une heure de rappel, à cette heure (heure de Paris), si la fois du jour n'est pas cochée, une notification avec le titre prévient la personne qui doit la faire, les deux pour « Nous deux ». Un rappel au plus par jour ; rien pour une fois passée. Créer, modifier, supprimer ou cocher une tâche commune prévient l'autre, pas une tâche « rien que pour moi » ([règles des notifications](../messaging/notifications.md), R12, décision 0080).

- Dans le code : `CalendarTaskReminderScheduler` (tâche planifiée de l'API, une fois par minute, `apps/couple/api/src/modules/agenda/primary/scheduler/`) appelle `RemindCalendarTasksUseCase` ; `CalendarTaskReminderService` lit d'une requête les tâches de tous les couples dont l'heure est passée aujourd'hui à Paris et pas encore rappelées ce jour (`CalendarTaskRepository.findWithReminderDue`), `CalendarTask.remind` garde celles dont aujourd'hui est une fois non cochée (`isReminderDue`), pose `lastRemindedOn` et écrit `CalendarTaskReminderDueEvent` avec le titre ; le relais de `messaging` en fait une notification `CALENDAR_TASK_REMINDER` (`calendarTaskReminderOf`, `push-notification-reminder.ts`) pour l'auteur (« Moi », ou une tâche « rien que pour moi »), l'autre (« Toi ») ou les deux (« Nous deux »). Une API arrêtée à l'heure du rappel l'envoie au premier passage du même jour, jamais le lendemain. Les gestes sur une tâche commune deviennent `CALENDAR_TASK_ADDED`, `_EDITED`, `_DELETED` ou `_CHECKED` pour l'autre, avec le titre et le jour (`CalendarTaskFactData`, `push-notification-rules-agenda.ts`). Dans la PWA, le service worker affiche le titre et « À faire aujourd'hui. » (`pushNotificationOf`) ; un toucher ouvre l'agenda.
- Écran : « Me le rappeler » (« Une notification si elle n'est pas faite ») puis « À », 20:00 quand on l'allume ; la ligne de la tâche le montre après l'écart (« Tous les 2 jours · 20:00 »).
- Source : [décision 0075](../../decisions/agenda/0075-taches-qui-se-repetent.md) ; propriétaire, 2026-12-08 (maquette `Agenda-taches`, « ca me va »). Validée par : Thomas De Sousa, 2026-12-08.

## Cas et exceptions

| Situation | Ce qui s'applique |
|---|---|
| Lire, modifier ou supprimer l'événement privé de l'autre | Refusé, `404` `CALENDAR_EVENT_NOT_FOUND`, comme un événement inexistant (R7) |
| Changer la visibilité de l'événement partagé de l'autre | Refusé, `403` `CALENDAR_EVENT_RESERVED_TO_OWNER` (R8) |
| Toute action sur l'agenda sans couple formé | Refusée, `404` `CALENDAR_EVENT_COUPLE_NOT_PAIRED` (R4, décision 0041) |
| Événement inconnu ou supprimé | Refusé, `404` `CALENDAR_EVENT_NOT_FOUND` (R7) |
| Lire, modifier, cocher ou supprimer la tâche « rien que pour moi » de l'autre, une tâche inconnue ou supprimée | Refusé, `404` `CALENDAR_TASK_NOT_FOUND`, comme une tâche inexistante (R20) |
| Cocher un jour où la tâche ne tombe pas | Refusé, `422` `CALENDAR_TASK_OCCURRENCE_INVALID` (R15) |
| Cocher une fois à venir | Refusé, `422` `CALENDAR_TASK_NOT_DUE` (R18) |
| Cocher une fois passée quand la suivante est arrivée | Refusé, `422` `CALENDAR_TASK_OCCURRENCE_PASSED` (R18) |
| Dire faite un autre jour que le jour prévu ou aujourd'hui | Refusé, `422` `CALENDAR_TASK_DONE_DAY_INVALID` (R18) |
| Cocher une fois déjà cochée, décocher une fois pas cochée | Accepté, rien ne change (R17) |
| Une tâche « rien que pour moi » avec « Toi » ou « Nous deux » | Refusée, `422` `CALENDAR_TASK_AUDIENCE_INVALID` (R20) |
| Changer la visibilité de la tâche partagée de l'autre | Refusé, `403` `CALENDAR_TASK_RESERVED_TO_OWNER` (R20) |
| Titre vide ou trop long, écart hors de 1 à 365, dernier jour avant le premier, heure de rappel invalide | Refusé, `422` `CALENDAR_TASK_TITLE_INVALID`, `CALENDAR_TASK_INTERVAL_INVALID`, `CALENDAR_TASK_DAYS_INVALID` ou `CALENDAR_TASK_REMINDER_INVALID` (R15) |
| Fois du jour cochée avant l'heure du rappel, ou jour où la tâche ne tombe pas | Aucun rappel (R21) |
| L'API arrêtée à l'heure du rappel | Le rappel part au premier passage de la tâche planifiée le même jour ; jamais le lendemain, une fois passée n'est jamais rappelée (R21) |
| Tâche modifiée ou supprimée pendant le passage du rappel | Le passage est annulé (`CALENDAR_TASK_VERSION_CONFLICT`, journalisé) et repris la minute suivante (R21) |
| Deux écritures de la même tâche en même temps | Refusée, `409` `CALENDAR_TASK_VERSION_CONFLICT` |
| Deux écritures du même événement en même temps | Refusée, `409` `CALENDAR_EVENT_VERSION_CONFLICT` |
| Titre vide ou trop long, description trop longue | Refusé, `422` `CALENDAR_EVENT_TITLE_INVALID` ou `CALENDAR_EVENT_DESCRIPTION_INVALID` (R2, R6) |
| Événement « rien que pour moi » qui n'est pas pour son auteur | Refusé, `422` `CALENDAR_EVENT_AUDIENCE_INVALID` (R11) |
| Étiquette inconnue, supprimée ou d'un autre couple | Refusée, `404` `CALENDAR_LABEL_NOT_FOUND` (R13) |
| 21e étiquette, nom vide ou trop long | Refusé, `409` `CALENDAR_LABEL_LIMIT_REACHED` ou `422` `CALENDAR_LABEL_NAME_INVALID` (R12) |
| Deux écritures de la même étiquette en même temps | Refusée, `409` `CALENDAR_LABEL_VERSION_CONFLICT` |
| Dernier jour avant le premier, heure de fin avant l'heure de début le même jour, heure de fin sans heure de début | Refusé, `422` `CALENDAR_EVENT_MOMENT_INVALID` (R5) |

## Voir aussi

- [Glossaire de l'agenda](glossary.md)
