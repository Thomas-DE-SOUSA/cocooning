# Glossaire de l'agenda

Les termes propres à l'agenda, avec leur nom dans le code. Les termes communs (agenda, événement d'agenda, couple, partenaire, propriétaire) sont dans le [glossaire transverse](../../../architecture/glossary.md).

| Terme | Nom dans le code | Définition |
|---|---|---|
| **Auteur** | `ownerId` | Le partenaire qui a créé l'événement |
| **Titre** | `CalendarEventTitle` | Le nom de l'événement, obligatoire |
| **Jour** | `startsOn` | Le jour où l'événement commence, un jour du calendrier (`AAAA-MM-JJ`) |
| **Jusqu'au** | `endsOn` | Le dernier jour d'un événement de plusieurs jours ; absent pour un événement d'un jour |
| **Heure de début, heure de fin** | `startsAt`, `endsAt` | Heures facultatives (`HH:MM`, heure de Paris) ; sans heure, l'événement dure toute la journée |
| **Toute la journée** | `startsAt` absent | Un événement sans heure |
| **Description** | `CalendarEventDescription` | Un texte simple et facultatif sous l'événement |
| **Partagé / rien que pour moi** | `CalendarEventVisibility` `SHARED` / `PRIVATE` | Un événement partagé est vu et modifié par les deux ; un événement « rien que pour moi » n'existe que pour son auteur |
| **Pour qui** | `CalendarEventAudienceEnum` (`OWNER`, `PARTNER`, `BOTH`) | Qui l'événement concerne, relatif à l'auteur ; affiché « Moi », « Toi » ou « Nous deux » selon qui regarde |
| **Pour qui, vu par qui regarde** | `ViewerAudienceEnum` (`ME`, `YOU`, `BOTH`) | Le « Pour qui » tel que la PWA l'affiche et le fait choisir : « Moi », « Toi » ou « Nous deux » pour le partenaire qui regarde ; traduit vers `CalendarEventAudienceEnum` selon qu'il est l'auteur ou non |
| **Étiquette** | `CalendarLabel` | Un nom et une couleur communs au couple, posés sur un événement pour le colorer |
| **Couleur d'étiquette** | `LabelColorEnum` | Une des huit teintes de la palette : sauge, rose, terre cuite, ocre, ardoise, prune, menthe, galet |
| **Tâche** | `CalendarTask` | Ce qu'un partenaire ou les deux doivent faire tous les N jours, cochée chaque fois (décision 0075) ; à ne pas confondre avec une ligne d'une liste de tâches de l'onglet Listes |
| **Qui la fait** | `CalendarEventAudienceEnum` sur la tâche | « Moi », « Toi » ou « Nous deux », comme le « Pour qui » d'un événement |
| **Écart** | `intervalDays` | Le nombre de jours entre deux fois d'une tâche (« tous les 3 jours ») |
| **Répétition** | `CalendarTaskRecurrence` | L'écart, le jour « À partir du » et le jour « Jusqu'au » d'une tâche, d'où se calculent ses fois |
| **À partir du** | `anchorOn` | Le jour d'où partent les fois ; devient le jour d'un rattrapage |
| **Fois** | calculée, jamais stockée | Un jour où tombe la tâche : `anchorOn` plus un multiple de l'écart, jusqu'à `endsOn` |
| **Coche** | `CalendarTaskCompletion` | Une fois faite : le jour prévu, le jour où elle a été faite, qui l'a cochée |
| **Prévue hier** | fois passée sans coche | Une fois pas cochée, montrée dans « À faire » jusqu'à la fois suivante |
| **Rappel** | `reminderAt`, `CALENDAR_TASK_REMINDER` | La notification envoyée à l'heure choisie si la fois du jour n'est pas cochée |
