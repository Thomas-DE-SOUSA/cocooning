# Agenda

L'agenda partage du couple : des evenements d'agenda (`CalendarEvent`) avec un titre, une description facultative, un moment (jour, dernier jour, heures de Paris), un auteur, une visibilite (partage ou rien que pour moi) et pour qui il est (`audience`, relatif a l'auteur, R11) ; les etiquettes communes au couple (`CalendarLabel`, nom et couleur, R12) ; les taches qui se repetent tous les N jours (`CalendarTask`, R15 a R21, decision 0076), avec leurs coches (`CalendarTaskCompletion`).

## A lire avant de commencer

Glossaire :
@../../../../../docs/couple/business-rules/agenda/glossary.md

Regles metier :
@../../../../../docs/couple/business-rules/agenda/rules.md

Architecture :
@../../../../../docs/couple/architecture/agenda/index.md

## Consignes de code

- Les use cases recoivent l'`ExecutionContext` complet, construit par l'API avec `AgendaCoupleGuardService` (decision 0041) ; aucun use case ne lit le couple lui-meme.
- La visibilite se filtre dans la requete (`findVisibleById`, `findVisibleOverlapping`), jamais en memoire apres chargement : l'evenement prive de l'autre repond `CALENDAR_EVENT_NOT_FOUND` comme un evenement inexistant (R7). Modifier et supprimer ne verifient donc pas l'auteur (R9) ; seule la visibilite le verifie (R8).
- Jours `YYYY-MM-DD` et heures `HH:MM` restent des chaines a l'heure de Paris, jamais des instants (decision 0047) : ils se comparent comme des chaines.
- `audience` et `labelId` voyagent dans les details (`createCalendarEventDetails`) ; le use case verifie l'etiquette par `ensureLabelUsable` (R13), sans `if` : `null` passe ; l'agregat verifie seul qu'un evenement prive est `OWNER` (`CalendarEventAudienceValidator`), a la creation, a la modification et pour rendre prive.
- Supprimer une etiquette passe par une unite de travail : `save` puis `CalendarEventRepository.clearLabel`, qui ne change pas la version des evenements (R14).
- Une etiquette n'a pas de visibilite : elle se lit par `coupleId` seul (`CalendarLabelRepository`), et `CalendarLabelPreconditionService` repond `CALENDAR_LABEL_NOT_FOUND` a un autre couple ou pour une etiquette supprimee (R13).
- Les fois d'une tache ne sont jamais stockees : `isOccurrence` et `followingDayOf` (`domain/services/calendar-task-occurrences.ts`) les calculent en jours UTC (`addDays`, `daysBetween` de `@cocooning/shared-kernel/utils`, partages avec la PWA) ; "aujourd'hui" est le jour de Paris de l'instant passe (`parisDayOf`), jamais `new Date()`.
- Une tache se lit entiere, toutes ses coches comprises (`CalendarTaskRepository`) ; la vue (`toCalendarTaskView(task, readerId, now)`) ne rend que celles des `CALENDAR_TASK_COMPLETION_WINDOW_DAYS` derniers jours. Cocher une fois deja cochee ou decocher une fois pas cochee ne change rien et n'ecrit aucun evenement (la version monte quand meme a l'enregistrement).
- Un rattrapage (fait aujourd'hui apres le jour prevu) pose `anchorOn` sur aujourd'hui et range la coche sous aujourd'hui (`scheduledOn` = `doneOn` = aujourd'hui) : la fois en retard n'existe plus, le rappel du jour ne sonne pas. Une serie finie ne repart pas (`CalendarTaskRecurrence.restartOn`) et garde la coche sous le jour prevu ; decocher ne ramene pas `anchorOn` (R18, `recordCompletion`).
- Rappel (R21) : `RemindCalendarTasksUseCase.execute()` n'a ni contexte ni commande, seule la tache planifiee de l'API le lance. `CalendarTaskReminderService.remindDueTasks(now)` lit en une requete les taches de tous les couples dont l'heure est venue aujourd'hui a Paris (`CalendarTaskRepository.findWithReminderDue(day, time)`, seule lecture entre couples du contexte), puis `CalendarTask.remind(now)` verifie seul la fois du jour, la coche et `lastRemindedOn` (`isReminderDue`, `domain/services/calendar-task-reminder.ts`) ; `saveReminders` ecrit le lot en une transaction. Le rappel ne change pas `updatedAt` ; son evenement a pour `userId` `CALENDAR_TASK_REMINDER_USER_ID` (UUID nul). Une fois passee n'est jamais rappelee.
- La description et le nom d'une etiquette appartiennent au couple : jamais dans un evenement ni dans un log (`core.md` regle 33). Le titre et le jour sont dans les evenements d'un evenement d'agenda (`CalendarEventFactData`, premier jour) et d'une tache (`CalendarTaskFactData` par `calendarTaskFactOf`, `anchorOn` ou le jour coche), avec la visibilite apres le geste, pour la notification de l'autre (decision 0081) et dans `CalendarTaskReminderDueEvent` (decision 0075) : jamais dans un log.

## Tests

- `givenEventOf(context, details)` et `givenPrivateEventOf(context, details)` (`__tests__/fixtures/agenda-test.fakes.ts`) posent un evenement sans evenement de domaine, `DINNER` par defaut (`audience` `BOTH`, `OWNER` pour l'evenement prive) ; `WEEKEND` (`agenda-test.data.ts`) couvre un evenement de plusieurs jours sans heure. `givenLabelOf(context, name, color)` pose une etiquette (`Sport`, `SAGE` par defaut). `AS_A`, `AS_B` (le couple) et `AS_STRANGER` (un autre couple) sont les contextes des specs.
- `givenTaskOf(context, details, visibility)` et `givenPrivateTaskOf(context)` posent une tache, `MEDICINE` par defaut (tous les 3 jours depuis le lundi 2026-12-07, l'exemple de R18) ; `morningOf(day)` donne 9 h a Paris ce jour-la. Le rappel est dans `remind-calendar-tasks.use-case.spec.ts` (`atParis(day, time)`) et `domain/services/calendar-task-reminder.spec.ts` (heure de Paris, changement d'heure). Le tableau de R18 est dans `check-calendar-task.use-case.spec.ts`, les fois dans `domain/services/calendar-task-occurrences.spec.ts`.
- Les cas de R5 (ordre des jours et des heures) sont dans `domain/value-objects/calendar-event-moment.vo.spec.ts` ; le chevauchement d'une plage de jours dans `list-calendar-events.use-case.spec.ts`.
