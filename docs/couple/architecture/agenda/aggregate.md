# Agrégats CalendarEvent, CalendarLabel et CalendarTask

Cette page décrit les agrégats `CalendarEvent`, `CalendarLabel` et `CalendarTask` du contexte `agenda` : leur état, leurs transitions et les invariants qu'ils garantissent. À lire avant de toucher à `calendar-event.aggregate.ts`, `calendar-label.aggregate.ts` ou `calendar-task.aggregate.ts`.

## Rôle et limites

`CalendarEvent` porte un événement d'agenda : son couple, son auteur, ses détails (titre, description, moment, pour qui) et sa visibilité. L'agrégat ne sait pas qui le regarde : la visibilité se filtre dans la requête du repository, si bien que modifier et supprimer n'ont pas à vérifier l'auteur (R9).

`CalendarLabel` porte une étiquette commune au couple : un nom, une couleur parmi huit, le partenaire qui l'a créée (R12). Les deux partenaires la modifient et la suppriment ; aucune visibilité ne la cache.

`CalendarTask` porte une tâche qui se répète tous les N jours ([décision 0076](../../decisions/agenda/0076-modele-des-taches.md)) : son couple, son auteur, son titre, qui la fait (`audience`), sa visibilité, sa répétition (`CalendarTaskRecurrence` : écart, `anchorOn`, `endsOn`), l'heure de son rappel et ses coches, des entités `CalendarTaskCompletion` réécrites avec elle. Ses fois ne sont jamais stockées : `isOccurrence` les calcule (R15). Comme un événement, elle ne sait pas qui la regarde : la visibilité se filtre dans la requête (R20).

## Comment c'est construit

| Élément | Rôle | Chemin |
|---|---|---|
| `CalendarEvent.create(input, now)` | L'auteur devient propriétaire ; visibilité `SHARED`, ou `PRIVATE` quand il coche « rien que pour moi » ; refuse un événement privé qui n'est pas pour son auteur ; enregistre `CalendarEventCreatedEvent` (R1, R3, R11) | `domain/models/calendar-event.aggregate.ts` |
| `CalendarEvent.edit(userId, details, now)` | Remplace les détails ; un événement privé reste pour son auteur ; enregistre `CalendarEventEditedEvent` (R9, R11) | idem |
| `CalendarEvent.share(userId, now)`, `CalendarEvent.makePrivate(userId, now)` | Change la visibilité, auteur seul ; partager garde l'`audience`, rendre privé demande `OWNER` ; enregistre `CalendarEventSharedEvent` ou `CalendarEventMadePrivateEvent` (R8, R11) | idem |
| `CalendarEvent.delete(userId, now)` | Suppression douce ; enregistre `CalendarEventDeletedEvent` (R9) | idem |
| `CalendarEvent.fromSnapshot`, `toSnapshot` | Relecture sans validation, sérialisation en primitives et dates ISO, par `calendarEventPropsFromSnapshot` et `calendarEventSnapshotFromProps` | idem, `domain/models/calendar-event.aggregate.snapshot.ts` |
| `CalendarEventMoment.create` | `startsOn` vrai jour ; `endsOn` vrai jour après `startsOn` ; `startsAt`, `endsAt` heures `HH:MM` ; `endsAt` seulement avec `startsAt`, et après lui sans `endsOn` (R5) | `domain/value-objects/calendar-event-moment.vo.ts` |
| `CalendarEventAccessValidator.ensureOwner` | Refuse `CALENDAR_EVENT_RESERVED_TO_OWNER` | `domain/services/calendar-event-access.validator.ts` |
| `CalendarLabel.create(input, now)` | Une étiquette du couple, au nom de 1 à `CALENDAR_LABEL_NAME_MAX_LENGTH` signes ; enregistre `CalendarLabelCreatedEvent` (R12) | `domain/models/calendar-label.aggregate.ts` |
| `CalendarLabel.edit(userId, name, color, now)` | Renomme et recolore d'un coup ; enregistre `CalendarLabelEditedEvent` (R12) | idem |
| `CalendarLabel.delete(userId, now)` | Suppression douce ; enregistre `CalendarLabelDeletedEvent` (R14) | idem |
| `CalendarLabelPreconditionService` | `loadCalendarLabel` (sinon `CALENDAR_LABEL_NOT_FOUND`, R13), `ensureLabelRoomLeft` (au plus `CALENDAR_LABEL_MAX_COUNT` étiquettes vivantes, sinon `CALENDAR_LABEL_LIMIT_REACHED`, R12) | `domain/services/calendar-label-precondition.service.ts` |
| `CalendarEventAudienceValidator.ensureFits` | Refuse `CALENDAR_EVENT_AUDIENCE_INVALID` pour un événement privé qui n'est pas `OWNER` | `domain/services/calendar-event-audience.validator.ts` |
| `CalendarTask.create(input, now)` | L'auteur devient propriétaire ; une tâche privée est `OWNER` ; sans coche ni rappel fait ; enregistre `CalendarTaskCreatedEvent` (R15, R20) | `domain/models/calendar-task.aggregate.ts` |
| `CalendarTask.edit(userId, details, visibility, now)` | Remplace titre, qui la fait, répétition et rappel pour les fois à venir, garde les coches ; seul l'auteur change la visibilité ; enregistre `CalendarTaskEditedEvent` (R19, R20) | idem |
| `CalendarTask.check(userId, { scheduledOn, doneOn }, now)` | Une fois déjà cochée ne change pas (sans événement) ; sinon `CalendarTaskCompletionValidator.ensureCheckable`, puis la coche ; fait aujourd'hui (à Paris) après le jour prévu : `anchorOn` passe à aujourd'hui et la coche se range sous aujourd'hui, la fois du jour, sauf pour une série finie, qui garde la coche sous le jour prévu ; enregistre `CalendarTaskCheckedEvent` (R17, R18) | idem, `domain/models/calendar-task-completions.ts` |
| `CalendarTask.uncheck(userId, scheduledOn, now)` | Retire la coche, sans ramener `anchorOn` ; une fois pas cochée ne change pas ; enregistre `CalendarTaskUncheckedEvent` (R17) | idem |
| `CalendarTask.delete(userId, now)` | Suppression douce ; enregistre `CalendarTaskDeletedEvent` (R19) | idem |
| `CalendarTaskRecurrence.create`, `restartOn` | Écart entier de `CALENDAR_TASK_INTERVAL_MIN_DAYS` à `CALENDAR_TASK_INTERVAL_MAX_DAYS`, `anchorOn` vrai jour, `endsOn` vrai jour au plus tôt `anchorOn` ; un rattrapage repart d'un jour (R15, R18) | `domain/value-objects/calendar-task-recurrence.vo.ts` |
| `isOccurrence`, `followingDayOf` | Fonctions pures : un jour où tombe la tâche (`anchorOn` plus un multiple de l'écart, jusqu'à `endsOn`), le jour où une fois laisse la place à la suivante (R15, R18) | `domain/services/calendar-task-occurrences.ts` |
| `CalendarTaskCompletionValidator.ensureCheckable` | `CALENDAR_TASK_OCCURRENCE_INVALID` (pas une fois), `CALENDAR_TASK_NOT_DUE` (à venir), `CALENDAR_TASK_OCCURRENCE_PASSED` (la fois suivante est arrivée), `CALENDAR_TASK_DONE_DAY_INVALID` (ni le jour prévu ni aujourd'hui) | `domain/services/calendar-task-completion.validator.ts` |
| `CalendarTaskAccessValidator` | `ensureAudienceFits` (`CALENDAR_TASK_AUDIENCE_INVALID`), `ensureVisibilityChangeAllowed` (`CALENDAR_TASK_RESERVED_TO_OWNER`) | `domain/services/calendar-task-access.validator.ts` |

## Événements

| Événement | `EVENT_NAME` | Données |
|---|---|---|
| `CalendarEventCreatedEvent` | `agenda.calendar-event.created` | `ownerId`, `visibility`, `title`, `day` (le premier jour, `startsOn`) |
| `CalendarEventEditedEvent`, `CalendarEventSharedEvent`, `CalendarEventMadePrivateEvent`, `CalendarEventDeletedEvent` | `agenda.calendar-event.edited`, `.shared`, `.made-private`, `.deleted` | `visibility` (après le geste), `title`, `day` (`CalendarEventFactData`) |
| `CalendarLabelCreatedEvent` | `agenda.calendar-label.created` | `ownerId`, `color` |
| `CalendarLabelEditedEvent` | `agenda.calendar-label.edited` | `color` |
| `CalendarLabelDeletedEvent` | `agenda.calendar-label.deleted` | aucune (`null`) |
| `CalendarTaskCreatedEvent` | `agenda.calendar-task.created` | `ownerId`, `visibility`, `title`, `day` (`anchorOn`) |
| `CalendarTaskEditedEvent`, `CalendarTaskDeletedEvent` | `agenda.calendar-task.edited`, `agenda.calendar-task.deleted` | `visibility`, `title`, `day` (`anchorOn`) (`CalendarTaskFactData`, `calendarTaskFactOf`) |
| `CalendarTaskCheckedEvent`, `CalendarTaskUncheckedEvent` | `agenda.calendar-task.checked`, `agenda.calendar-task.unchecked` | `visibility`, `title`, `day` : le jour où elle a été faite (`doneOn`), ou le jour décoché |

Chaque événement porte l'`ExecutionContext` complet. Le titre et le jour d'un événement ou d'une tâche sont dans ses événements pour la notification de l'autre partenaire ([décision 0081](../../decisions/messaging/0081-modele-des-notifications-communes.md)), avec la visibilité qui décide de l'envoyer (R13 des notifications) : jamais dans un log. Aucun ne porte la description ni le nom d'une étiquette.

## Invariants

| N° | Invariant | Appliqué par |
|---|---|---|
| INV-001 | Un événement a un titre de 1 à `CALENDAR_EVENT_TITLE_MAX_LENGTH` signes, sans espaces autour (`CALENDAR_EVENT_TITLE_INVALID`, R2) | `CalendarEventTitle.create` |
| INV-002 | Une description fait au plus `CALENDAR_EVENT_DESCRIPTION_MAX_LENGTH` signes sans espaces autour ; vide, elle est absente (`CALENDAR_EVENT_DESCRIPTION_INVALID`, R6) | `CalendarEventDescription.create` |
| INV-003 | Le dernier jour vient après le premier ; une heure de fin demande une heure de début, et vient après elle sur un seul jour (`CALENDAR_EVENT_MOMENT_INVALID`, R5) | `CalendarEventMoment.create` |
| INV-004 | Seul l'auteur change la visibilité (`CALENDAR_EVENT_RESERVED_TO_OWNER`, R8) | agrégat (`ensureOwner`) |
| INV-005 | L'auteur et le couple d'un événement ne changent jamais | agrégat (propriétés `readonly`) |
| INV-006 | L'agrégat ne modifie jamais `version` ; il part de 1 et la base l'incrémente | agrégat, repository |
| INV-007 | Un événement privé est pour son auteur : `audience` vaut `OWNER` à la création, à la modification et pour être rendu privé (`CALENDAR_EVENT_AUDIENCE_INVALID`, R11) | agrégat (`CalendarEventAudienceValidator.ensureFits`) |
| INV-008 | Une étiquette a un nom de 1 à `CALENDAR_LABEL_NAME_MAX_LENGTH` signes sans espaces autour (`CALENDAR_LABEL_NAME_INVALID`) et une couleur de `LabelColorEnum` (R12) | `CalendarLabelName.create`, contrat |
| INV-009 | Un couple a au plus `CALENDAR_LABEL_MAX_COUNT` étiquettes vivantes (`CALENDAR_LABEL_LIMIT_REACHED`, R12) ; deux créations au même instant peuvent dépasser la borne, sans verrou : limite connue, acceptée | `CalendarLabelPreconditionService.ensureLabelRoomLeft` |
| INV-010 | L'étiquette d'un événement est `null` ou une étiquette vivante de son couple (`CALENDAR_LABEL_NOT_FOUND`, R13) | `CalendarLabelPreconditionService.ensureLabelUsable`, à la création et à la modification |
| INV-011 | Une étiquette supprimée ne colore plus aucun événement : ses événements la perdent dans la même transaction (R14) | `DeleteCalendarLabelUseCase`, `CalendarEventRepository.clearLabel` |
| INV-012 | Une tâche a un titre de 1 à `CALENDAR_EVENT_TITLE_MAX_LENGTH` signes (`CALENDAR_TASK_TITLE_INVALID`), un écart de 1 à 365 jours (`CALENDAR_TASK_INTERVAL_INVALID`), un `endsOn` au plus tôt `anchorOn` (`CALENDAR_TASK_DAYS_INVALID`) et un rappel `HH:MM` ou aucun (`CALENDAR_TASK_REMINDER_INVALID`) (R15) | `createCalendarTaskDetails` |
| INV-013 | Une tâche privée est faite par son auteur (`CALENDAR_TASK_AUDIENCE_INVALID`) ; seul l'auteur change sa visibilité (`CALENDAR_TASK_RESERVED_TO_OWNER`) (R20) | agrégat (`CalendarTaskAccessValidator`) |
| INV-014 | Une coche par fois : cocher une fois déjà cochée ne change rien | agrégat (`hasCompletionOn`), contrainte unique de `agenda_task_completion` |
| INV-015 | Seule se coche une fois venue, pas encore remplacée par la suivante, faite le jour prévu ou aujourd'hui à Paris (R17, R18) | agrégat (`CalendarTaskCompletionValidator.ensureCheckable`) |

## Décisions liées

- [Décision 0046](../../decisions/agenda/0046-regles-de-l-agenda.md) : règles de l'agenda
- [Décision 0056](../../decisions/agenda/0056-pour-qui-et-etiquettes.md) : pour qui est un événement, et des étiquettes de couleur
- [Décision 0047](../../decisions/agenda/0047-moments-de-l-agenda-en-heure-de-paris.md) : jours et heures de Paris, sans instant
- [Décision 0075](../../decisions/agenda/0075-taches-qui-se-repetent.md) et [décision 0076](../../decisions/agenda/0076-modele-des-taches.md) : les tâches qui se répètent
