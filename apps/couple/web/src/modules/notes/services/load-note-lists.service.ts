import 'server-only';
import { NoteListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import type { NoteListsReading } from '../view-models/note-lists-screen.view-model';
import { notesModule } from './notes-module.factory';

// Read by the Lists tab with the session cookie of the request (decision 0036). Decision 0077: « Nos listes » are the
// lists of kind TASKS, the only kind the tab creates; the groceries are no longer notes.
export function loadNoteLists(): Promise<NoteListsReading> {
    return notesModule().listNoteLists.execute(NoteListKindEnum.TASKS);
}
