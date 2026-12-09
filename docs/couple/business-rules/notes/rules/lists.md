# Règles des listes

Les listes de « Nos listes » dans l'onglet Listes (« Noël », « Valise ») : des notes à cases. L'onglet, caché par la [décision 0063](../../../decisions/frontend/0063-onglet-wishlist.md), revient par la [décision 0077](../../../decisions/0077-onglet-listes-courses-par-rayon.md) ; les courses n'y sont plus des notes, elles ont leurs [règles des courses](../../groceries/rules.md). À lire avant de toucher aux listes ou à l'onglet Listes. Les envies ont leurs propres règles : [règles des envies](../../wishlist/rules.md).

## Les listes

### R26. Une liste est une note à cases, dans « Nos listes »

Je crée une liste dans « Nos listes », commune ou rien que pour moi, avec un titre et, si je veux, un emoji. Il n'y a plus de sections Courses et Tâches (décision 0077). Elle suit les règles des notes : elle est à moi et à notre couple (R1), privée elle n'existe que pour moi (R4), commune nous l'écrivons à deux en direct (R6).

- Dans le code : `CreateNoteListUseCase`, `Note.createList` (visibilité de l'espace, `visibilityOfSpace`), `NoteList`, `NoteListKindEnum`, `NoteListEmoji` (`NOTE_LIST_EMOJI_MAX_LENGTH` points de code), `EditNoteListUseCase`, `Note.editList` (les deux partenaires sur une liste commune, comme R6) ; une liste s'ouvre, s'écrit à deux, se partage, se rend privée et se supprime par les routes et le canal temps réel des notes ; `GetNoteUseCase` dit sa section et son emoji (`NoteDetailView`) ; côté PWA, `NoteListsGateway` et `createNoteListFormSchema` (titre comme R8, emoji vide en `null`, section et espace obligatoires) ; écran (caché depuis la décision 0063) : feuille « Nouvelle liste » de l'onglet (`NewListSheetContainer`, section de l'onglet, « Commune » par défaut), la liste créée s'ouvre ; « ⋯ » de la page d'une liste (`NoteListSheetContainer` : titre et emoji pour les deux, suppression par sa propriétaire, [décision 0059](../../../decisions/frontend/0059-ecran-des-listes.md)).
- Source : [décision 0058](../../../decisions/notes/0058-listes-sur-les-notes.md), décision 0077. Validée par : Thomas De Sousa, 2026-11-26 (« go ») ; changement validé le 2026-12-09 (« go »).

### R27. Les listes vivent dans l'onglet Listes

Une liste n'apparaît ni dans « Partagé » ni dans « Privé » des notes, ni dans « Modifiées récemment » ; on ne la range pas dans un dossier.

- Dans le code : `NoteRepository.findVisible`, `findVisibleIn`, `countVisibleByFolder` et `countVisibleBySpace` filtrent `list_kind IS NULL` dans la requête (`ordinaryNotesVisibleTo`, `apps/couple/api/src/modules/notes/secondary/repositories/note-prisma.query.ts`) ; `Note.createList` crée à la racine, `Note.moveTo` refuse une liste (`NoteListValidator.ensureMovable`, `NOTE_LIST_NOT_MOVABLE`) ; la PWA ouvre une liste dans sa page (`/lists/:noteId`), et `presentNotePage` y renvoie une liste ouverte par l'adresse d'une note ; depuis la décision 0063, `/lists` et `/lists/:noteId` renvoient vers `/wishlist`.
- Source : décision 0058. Validée par : Thomas De Sousa, 2026-11-26 (« go »).

### R28. L'accueil dit ce qui reste

« Nos listes » montre les listes communes et les miennes, une liste rien que pour moi marquée d'un cadenas, et dit pour chacune combien de cases restent à cocher (décision 0077).

- Dans le code : `ListNoteListsUseCase`, `NoteRepository.findVisibleLists` (la plus récemment modifiée d'abord) ; `SaveNoteDocumentUseCase` compte les lignes non cochées par `NoteChecklistReader` (`YjsNoteChecklistReader` : éléments `taskItem` sans `checked` vrai, à toute profondeur) et les écrit avec le document (`NoteContentRepository.saveContent`, colonne `open_item_count`) ; la PWA range en « Communes » et « Rien que pour moi » par la visibilité (`presentNoteListsPage`, `NoteListsHomeView`, « N à prendre » / « N à faire », « Tout est pris » / « Tout est fait »).
- Source : décision 0058, décision 0077. Validée par : Thomas De Sousa, 2026-11-26 (« go ») ; changement validé le 2026-12-09 (« go »).

## Cocher

Depuis la décision 0077, une liste s'ouvre dans l'éditeur des notes : une case cochée se barre sur place. R29, R30 et R31 sont remplacées par cette décision ; leur code reste jusqu'au lot de l'écran, qui le retire.

### R29. Une coche garde qui l'a faite

Je coche « Pain » : la case prend ma couleur, et chez l'autre elle dit « Toi ». Terre cuite pour « Moi », sauge pour « Toi », selon qui regarde.

- Dans le code (PWA) : `checkLine(line, viewerId)` garde le premier qui coche dans `checkedBy`, `uncheckLine` l'efface ; `presentChecklist(lines, viewerId)` dit pour chaque ligne cochée `ViewerCheckerEnum.ME` ou `YOU` (`null` pour une ligne cochée sans `checkedBy`) (`packages/couple/client-business-logic/src/notes/domain/models/`) ; l'écran écrit `checkedBy` sur le `taskItem` du document (`writeChecklistLine`, `apps/couple/web/src/modules/notes/gateways/yjs/`), que l'éditeur des notes garde (`NoteTaskItem`), et colore la case (`ChecklistBox`) ; qui regarde est le `viewerId` de `presentNoteListPage`.

- Source : décision 0058. Validée par : Thomas De Sousa, 2026-11-26 (« go »).

### R30. Une ligne cochée descend dans « Fait »

Une ligne cochée se barre et descend dans « Fait » ; je la décoche, elle remonte avec les lignes à prendre.

- Dans le code (PWA) : `presentChecklist` rend `open` puis `done`, chacun dans l'ordre du document ; cocher ne change que les attributs de la ligne, jamais sa place (`useChecklist`, `ChecklistView`).

- Source : décision 0058. Validée par : Thomas De Sousa, 2026-11-26 (« go »).

### R31. « Vider les faits » retire les lignes cochées

Je vide les faits : les lignes cochées disparaissent pour nous deux, sans historique.

- Dans le code (PWA) : `linesToClear(lines)` rend les lignes cochées à retirer du document partagé ; `removeChecklistLines` les retire en une seule transaction Yjs, après la confirmation `ClearDoneSheetView`.

- Source : décision 0058. Validée par : Thomas De Sousa, 2026-11-26 (« go »).

### R32. On voit quand l'autre est dans la liste

Pendant que nous sommes tous les deux dans la même liste, je vois « Ton âme sœur est dans la liste », et ses coches arrivent tout de suite.

- Dans le code : le canal temps réel des notes (`NoteCollaborationServer`, [décision 0040](../../../decisions/notes/0040-edition-a-deux-par-hocuspocus-dans-l-api.md)) ; la présence est celle de Hocuspocus, sans code serveur propre aux listes : chaque téléphone partage son `viewerId` dans l'awareness (`HocuspocusNoteDocumentGateway`, `isPartnerPresent`), la page montre `PartnerPresenceBadge`.
- Source : décision 0058. Validée par : Thomas De Sousa, 2026-11-26 (« go »).

## Cas et exceptions

| Situation | Ce qui s'applique |
|---|---|
| Ouvrir, modifier ou supprimer la liste « rien que pour moi » de l'autre | Refusée, `404` `NOTE_NOT_FOUND`, comme une liste inexistante (R4) |
| Modifier par une route des listes une note qui n'est pas une liste | Refusée, `404` `NOTE_LIST_NOT_FOUND` (R26) |
| Ranger une liste dans un dossier, ou la déplacer par la route des notes | Refusé, `422` `NOTE_LIST_NOT_MOVABLE` (R27) |
| Emoji vide ou trop long | Refusé, `422` `NOTE_LIST_EMOJI_INVALID` (R26) |
| Titre vide ou trop long | Refusé, `422` `NOTE_TITLE_INVALID` (R8) |
| Un document illisible à l'enregistrement | Le contenu est enregistré, ses lignes comptent 0 (R28) |
