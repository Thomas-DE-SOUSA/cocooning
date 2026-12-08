---
nature: technique
status: acceptée
date: 2026-12-08
deciders: [Thomas De Sousa]
validated-by: Thomas De Sousa, 2026-12-08
validated-on: 2026-12-08
supersedes:
superseded-by:
premortem:
---

# 0076: Les tâches, un agrégat `CalendarTask` de l'agenda et un rappel planifié dans l'API

## Contexte

La [décision 0075](0075-taches-qui-se-repetent.md) ajoute à l'agenda des tâches qui se répètent tous les N jours, cochées, rappelées par une notification. Les fois d'une tâche ne sont pas des événements : elles n'ont pas d'heure de fin, se décalent quand on rattrape un oubli et ne doivent pas remplir la table des événements.

## Décision

- **Un agrégat `CalendarTask`** du contexte `agenda` (table `agenda_task`) : titre (`CalendarTaskTitle`, mêmes bornes que le titre d'un événement), « Qui la fait » (`CalendarEventAudienceEnum`, relatif à l'auteur comme un événement), visibilité (`CalendarEventVisibilityEnum`, `PRIVATE` seulement avec `OWNER`), écart en jours (1 à 365), jour d'ancrage `anchorOn` (« À partir du », puis le jour d'un rattrapage), `endsOn` facultatif, heure du rappel `reminderAt` facultative (`HH:MM`, heure de Paris), `lastRemindedOn`.
- **Les coches** sont des entités `CalendarTaskCompletion` de l'agrégat (table `agenda_task_completion`, unique par tâche et jour prévu) : le jour prévu, le jour où elle a été faite, qui l'a cochée, quand.
- **Les fois ne sont jamais stockées** : une fonction pure du domaine les calcule (`anchorOn + k × écart`, jusqu'à `endsOn`). Le serveur s'en sert pour valider une coche et pour le rappel ; le client métier, pour le calendrier, « À faire », « Prévue hier » et les prochaines fois de la feuille.
- **Rattraper un oubli** : cocher une fois passée avec « aujourd'hui » enregistre la coche et pose `anchorOn` sur aujourd'hui ; avec le jour prévu, rien d'autre ne change. Modifier l'écart ou « À partir du » repart du nouvel ancrage ; les coches restent.
- **Routes** : `GET /calendar-tasks` (les tâches visibles et leurs coches récentes), `POST /calendar-tasks`, `PUT /calendar-tasks/:taskId`, `DELETE /calendar-tasks/:taskId`, `PUT /calendar-tasks/:taskId/completions/:day` (corps : le jour fait, le jour prévu ou aujourd'hui), `DELETE /calendar-tasks/:taskId/completions/:day`. Couple isolé, tâche privée de l'autre en 404 (`core.md` règle 27).
- **Le rappel** : un `CalendarTaskReminderScheduler` dans l'API, sur le modèle de `PhotoPromptScheduler` (un tic par minute, pas de worker ni de file, décisions D6, D10, D11), activé par `CALENDAR_TASK_REMINDER_SCHEDULER_ENABLED`. `RemindCalendarTasksUseCase` cherche les tâches dont l'heure est passée aujourd'hui à Paris, dont aujourd'hui est une fois non cochée et pas encore rappelée ; il pose `lastRemindedOn` et écrit un `CalendarTaskReminderDueEvent` dans l'outbox de l'agenda. Le relais du contexte `messaging` en fait une notification `CALENDAR_TASK_REMINDER` (nouvelle valeur de `PushNotificationKindEnum`) pour qui doit la faire, avec le titre ; le service worker ouvre l'agenda au toucher.
- **Côté PWA** : le module web `agenda` ; la feuille gagne le segment « Événement » / « Tâche ».

## Alternatives écartées

- **Créer un événement par fois** : des centaines de lignes pour une tâche sans fin, et un rattrapage qui réécrit toutes les suivantes.
- **Une règle de répétition iCalendar (RRULE)** : trop large pour « tous les N jours ».
- **`@nestjs/schedule`** : une dépendance de plus pour ce que fait déjà le planificateur des photos.

## Conséquences

- Nouvelle variable d'environnement `CALENDAR_TASK_REMINDER_SCHEDULER_ENABLED` (API, `.env.example`, `env.ts`), désactivée dans les E2E qui appellent `tick()`.
- Migration des deux tables, glossaire de l'agenda, règles R15 à R21.

## Risques

- Un rappel manqué si l'API est arrêtée à l'heure dite : le tic suivant le rattrape le même jour, jamais le lendemain.
