# Agrégats Note, Folder et NoteCard

Cette page décrit les agrégats `Note`, `Folder` et `NoteCard` du contexte `notes` : leur état, leurs transitions et les invariants qu'ils garantissent. À lire avant de toucher à `note.aggregate.ts`, `folder.aggregate.ts` ou `note-card.aggregate.ts`.

## Rôle et limites

`Note` porte les métadonnées d'une note : son couple, sa propriétaire, son titre, sa visibilité et son dossier (`null` à la racine de son espace). Une liste de l'onglet Listes ([décision 0058](../../decisions/notes/0058-listes-sur-les-notes.md)) est une `Note` qui porte en plus une `NoteList` (section `NoteListKindEnum` et emoji facultatif `NoteListEmoji`, R26) ; une note ordinaire n'en a pas (`null`). Toute note porte aussi `openItemCount`, les lignes pas encore cochées de son contenu (R28), que l'agrégat lit sans jamais l'écrire : il change avec le document, par `NoteContentRepository.saveContent`, sans version ; l'enregistrement du document d'une note commune écrit seulement `NoteWrittenEvent` dans la même transaction. `Folder` porte un dossier ([décision 0052](../../decisions/notes/0052-dossiers-et-dossiers-ia.md)) : son couple, sa créatrice, son espace, son genre (`FolderKindEnum`, classique ou IA), son dossier parent, son nom et, en haut d'un arbre IA seulement, son sujet et sa fiche type (`SmartFolderSettings`, R17, R18). `NoteCard` porte la fiche d'une note d'un dossier IA ([décision 0054](../../decisions/notes/0054-recherche-des-fiches-searxng-et-gemini.md)) : sa note, son statut (`NoteCardStatusEnum`), ce que le couple a tapé (`NoteCardQuery`), ses cases (`CardField` : nom, valeur ou `null` pour « non trouvé », marque `isManual`), ses candidats, ses sources, la date de sa recherche et la partenaire qui l'a demandée. Un espace n'est pas un agrégat : « Partagé » et « Privé » sont les valeurs de `NoteSpaceEnum`, et l'espace d'une note se lit dans sa visibilité (`visibilityOfSpace`, `spaceOfVisibility`, `domain/models/note-space.ts`). Le contenu riche est un document Yjs à part, synchronisé par le canal temps réel ([décision 0040](../../decisions/notes/0040-edition-a-deux-par-hocuspocus-dans-l-api.md)). L'agrégat ne sait pas qui le regarde : la visibilité se filtre dans la requête du repository.

## Comment c'est construit

| Élément | Rôle | Chemin |
|---|---|---|
| `Note.create(input, now)` | La créatrice devient propriétaire ; la note prend la visibilité de l'espace demandé et se range dans le dossier donné, de cet espace ; enregistre `NoteCreatedEvent` (R1, R2, R11, R13) | `domain/models/note.aggregate.ts` |
| `Note.createList(input, now)` | Une liste d'une section, à la racine de son espace, jamais dans un dossier ; comme `create`, la visibilité vient de l'espace et l'agrégat enregistre `NoteCreatedEvent` (R1, R26, R27) | idem |
| `Note.editList(userId, title, emoji, now)` | Change le titre et l'emoji d'une liste, sinon `NOTE_LIST_NOT_FOUND` ; enregistre `NoteListEditedEvent` (R6, R26) | idem |
| `Note.rename(userId, title, now)` | Change le titre ; enregistre `NoteRenamedEvent` (R6) | idem |
| `Note.share(userId, now)`, `Note.makePrivate(userId, now)` | Change la visibilité, propriétaire seule ; une note qui change d'espace revient à la racine du nouvel espace ; enregistre `NoteSharedEvent` ou `NoteMadePrivateEvent` (R5, R11) | idem |
| `Note.moveTo(userId, space, folder, now)` | Refuse une liste (`NOTE_LIST_NOT_MOVABLE`, R27) ; range la note dans un dossier ou à la racine d'un espace ; vers l'autre espace, change d'abord la visibilité (propriétaire seule) ; enregistre `NoteMovedEvent` (R11) | idem |
| `Note.delete(userId, now)` | Suppression douce, propriétaire seule ; enregistre `NoteDeletedEvent` (R7) | idem |
| `Note.fromSnapshot`, `toSnapshot` | Relecture sans validation, sérialisation en primitives et dates ISO | idem |
| `NoteAccessValidator.ensureOwner` | Refuse `NOTE_RESERVED_TO_OWNER` | `domain/services/note-access.validator.ts` |
| `NoteListValidator.ensureList`, `ensureMovable` | Refusent `NOTE_LIST_NOT_FOUND` (la note n'est pas une liste) et `NOTE_LIST_NOT_MOVABLE` (R26, R27) | `domain/services/note-list.validator.ts` |
| `NoteList`, `NoteListEmoji` | Section et emoji d'une liste ; emoji coupé, de 1 à `NOTE_LIST_EMOJI_MAX_LENGTH` points de code (`NOTE_LIST_EMOJI_INVALID`), `createOptional` pour l'absence d'emoji ; `NoteList.snapshotOf` et `fromSnapshot` pour les colonnes `list_kind` et `emoji` | `domain/value-objects/note-list.vo.ts`, `note-list-emoji.vo.ts` |
| `Folder.create(input, now)` | Un dossier à la racine d'un espace ou sous un dossier du même espace, classique ou IA, IA dans un dossier IA (`SmartFolderValidator.kindOf`) ; enregistre `FolderCreatedEvent` (R13, R17, R18) | `domain/models/folder.aggregate.ts` |
| `Folder.editTemplate(userId, settings, now)` | Remplace le sujet et la fiche type du dossier qui les porte, sinon `FOLDER_NOT_SMART` ; enregistre `FolderTemplateEditedEvent` (R17) | idem |
| `cardContextOf(lineage)` | Dans la lignée d'un dossier (racine d'abord), remonte les dossiers IA jusqu'au plus proche qui porte les réglages : le contexte des fiches, ou `null` (R18) | `domain/models/card-context.ts` |
| `Folder.rename(userId, name, now)` | Change le nom ; enregistre `FolderRenamedEvent` (R13, R14) | idem |
| `Folder.moveTo(userId, parent, parentPath, now)` | Change le dossier parent, dans le même espace, jamais en lui-même ni sous l'un de ses sous-dossiers ; enregistre `FolderMovedEvent` (R15) | idem |
| `Folder.delete(userId, now)` | Suppression douce ; le contenu remonte par `FolderRepository.moveContentUp` ; enregistre `FolderDeletedEvent` (R16) | idem |
| `NoteCard.create(input, now)` | La fiche d'une note ajoutée par son nom, `PENDING`, une case vide par case de la fiche type ; enregistre `NoteCardRequestedEvent` (R19, R20) | `domain/models/note-card.aggregate.ts` |
| `NoteCard.chooseCandidate`, `refine`, `refresh` | Relancent la recherche (`PENDING`) avec un candidat, une précision, ou la fiche type du dossier en gardant les cases corrigées ; refusés pendant une recherche (`NOTE_CARD_STATUS_INVALID`) ; enregistrent `NoteCardRequestedEvent` (R19, R22) | idem |
| `NoteCard.recordCandidates`, `recordResult`, `fail`, `markLimitReached` | Fin d'une recherche, depuis `PENDING` seulement : `CHOOSING`, `FILLED`, `FAILED`, `LIMIT_REACHED` ; enregistrent `NoteCardSearchedEvent` (R19 à R23) | idem |
| `NoteCard.correctField` | Une case corrigée à la main (`isManual`) ; enregistre `NoteCardCorrectedEvent` (R22) | idem |
| `NoteCard.adoptTemplate`, `applyEditedTemplate` | La fiche prend une fiche type en gardant les cases de même nom ; la seconde relance une fiche remplie qui gagne une case ; enregistrent `NoteCardTemplateAdoptedEvent` (R22, R25) | idem |
| `FolderPlacementValidator.ensureInSpace`, `ensureMovable` | Refusent `FOLDER_SPACE_MISMATCH` et `FOLDER_MOVE_INVALID` | `domain/services/folder-placement.validator.ts` |

## Événements

| Événement | `EVENT_NAME` | Données |
|---|---|---|
| `NoteCreatedEvent` | `notes.note.created` | `ownerId`, `visibility`, `title` |
| `NoteRenamedEvent` | `notes.note.renamed` | aucune (`null`) |
| `NoteSharedEvent` | `notes.note.shared` | `visibility`, `title` (`NoteFactData`) |
| `NoteMadePrivateEvent` | `notes.note.made-private` | `visibility`, `title` |
| `NoteDeletedEvent` | `notes.note.deleted` | `visibility`, `title` |
| `NoteWrittenEvent` | `notes.note.written` | `visibility` (`SHARED`), `title` : de l'écriture dans une note commune, au nom de la partenaire dont la connexion a enregistré le document (`Note.recordWriting`, `NoteWritingService`) |
| `NoteListEditedEvent` | `notes.note.list-edited` | aucune (`null`) |
| `NoteMovedEvent` | `notes.note.moved` | `folderId` (`null` à la racine) |
| `FolderCreatedEvent` | `notes.folder.created` | `ownerId`, `space`, `kind`, `parentFolderId` |
| `FolderTemplateEditedEvent` | `notes.folder.template-edited` | aucune (`null`) |
| `NoteCardRequestedEvent` | `notes.note-card.requested` | `noteId`, `status` |
| `NoteCardSearchedEvent` | `notes.note-card.searched` | `noteId`, `status` |
| `NoteCardCorrectedEvent` | `notes.note-card.corrected` | `noteId`, `status` |
| `NoteCardTemplateAdoptedEvent` | `notes.note-card.template-adopted` | `noteId`, `status` |
| `FolderRenamedEvent` | `notes.folder.renamed` | aucune (`null`) |
| `FolderMovedEvent` | `notes.folder.moved` | `parentFolderId` |
| `FolderDeletedEvent` | `notes.folder.deleted` | aucune (`null`) |

Chaque événement porte l'`ExecutionContext` complet. Le titre d'une note n'est que dans ses événements de création, de partage, de passage en privé, de suppression et d'écriture, pour la notification de l'autre ([décision 0081](../../decisions/messaging/0081-modele-des-notifications-communes.md)), jamais dans un log ; aucun ne porte l'emoji d'une liste, le décompte de ses lignes, le nom d'un dossier, son sujet, sa fiche type, ce que le couple a tapé, une valeur de fiche ni le contenu. Les événements d'une fiche, au nom de la partenaire qui a demandé la recherche, vont aussi dans `note_event` ; le relais de `messaging` ne les notifie pas. Les événements des dossiers vont dans la même outbox `note_event` ; le relais de `messaging` ne les notifie pas. Un déplacement vers l'autre espace enregistre `NoteSharedEvent` ou `NoteMadePrivateEvent`, puis `NoteMovedEvent` : une note rangée dans « Partagé » notifie l'autre comme un partage (R9). Les notes et sous-dossiers qui remontent à la suppression d'un dossier changent par une requête groupée, sans événement.

## Invariants

| N° | Invariant | Appliqué par |
|---|---|---|
| INV-001 | Une note a un titre de 1 à `NOTE_TITLE_MAX_LENGTH` signes, sans espaces autour (`NOTE_TITLE_INVALID`, R8) | `NoteTitle.create` |
| INV-002 | Une note naît partagée, à la créatrice (R1, R2) | agrégat (`create`) |
| INV-003 | Seule la propriétaire change la visibilité ou supprime (`NOTE_RESERVED_TO_OWNER`, R5, R7) | agrégat (`ensureOwner`) |
| INV-004 | La propriétaire et le couple d'une note ne changent jamais | agrégat (propriétés `readonly`) |
| INV-005 | L'agrégat ne modifie jamais `version` ; il part de 1 et la base l'incrémente | agrégat, repository |
| INV-006 | Une note rangée dans un dossier a la visibilité de l'espace du dossier (`FOLDER_SPACE_MISMATCH`, R11) | `Note` (`create`, `moveTo`, changement de visibilité) |
| INV-007 | Un dossier a un nom de 1 à `FOLDER_NAME_MAX_LENGTH` signes, sans espaces autour (`FOLDER_NAME_INVALID`, R13) | `FolderName.create` |
| INV-008 | Un dossier ne change jamais d'espace ; son parent est du même espace et n'est ni lui-même ni l'un de ses descendants (`FOLDER_MOVE_INVALID`, R15) | `Folder` (`create`, `moveTo`) |
| INV-010 | Un dossier IA en haut d'un arbre porte un sujet de 1 à `FOLDER_SUBJECT_MAX_LENGTH` signes et une fiche type de 1 à `CARD_TEMPLATE_MAX_FIELDS` cases uniques ; un dossier classique n'en porte pas ; un dossier créé dans un dossier IA est IA et n'en porte pas (R17, R18) | `SmartFolderValidator`, `FolderSubject`, `CardTemplate` |
| INV-011 | Une fiche a une note et une seule (`note_card_couple_id_note_id_key`) ; ses cases suivent la fiche type qu'elle a prise ; une case corrigée à la main n'est jamais écrasée par une recherche (R22) | `NoteCard`, `fieldsFilledWith`, base |
| INV-012 | Une recherche ne se termine que depuis `PENDING`, et ne se relance que hors de `PENDING` (`NOTE_CARD_STATUS_INVALID`) | `NoteCardStatusValidator` |
| INV-013 | Une liste a une section ; son emoji, s'il y en a un, fait de 1 à `NOTE_LIST_EMOJI_MAX_LENGTH` points de code, sans espaces autour (`NOTE_LIST_EMOJI_INVALID`, R26) | `NoteList`, `NoteListEmoji.create` |
| INV-014 | Une liste n'est jamais dans un dossier : créée à la racine de son espace, jamais déplacée (`NOTE_LIST_NOT_MOVABLE`, R27) ; changer sa visibilité la laisse à la racine (R11) | `Note` (`createList`, `moveTo`) |
| INV-015 | La section d'une note ne change jamais : une note ordinaire ne devient pas une liste, ni l'inverse | `Note` (aucune méthode ne la change) |
| INV-009 | Un dossier supprimé ne contient plus rien : ses notes et sous-dossiers remontent dans la même transaction (R16) | `DeleteFolderUseCase`, `FolderRepository.moveContentUp` |

## Décisions liées

- [Décision 0039](../../decisions/notes/0039-regles-des-notes.md) : règles des notes
- [Décision 0052](../../decisions/notes/0052-dossiers-et-dossiers-ia.md) : dossiers de notes
- [Décision 0054](../../decisions/notes/0054-recherche-des-fiches-searxng-et-gemini.md) : recherche des fiches
- [Décision 0058](../../decisions/notes/0058-listes-sur-les-notes.md) : l'onglet Listes, des notes à cocher
