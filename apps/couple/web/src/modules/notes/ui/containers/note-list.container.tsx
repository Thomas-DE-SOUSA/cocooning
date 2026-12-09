'use client';

import { useMemo } from 'react';
import { HocuspocusNoteDocumentGateway } from '../../gateways/hocuspocus/hocuspocus-note-document.gateway';
import { useNoteListScreen } from '../../hooks/use-note-list-screen';
import { useNoteListSheet } from '../../hooks/use-note-list-sheet';
import type { NoteListViewModel } from '../../view-models/note-list-page.view-model';
import { NoteEditorView } from '../views/note-editor.view';
import { NoteListHeaderView } from '../views/note-list-header.view';
import { NoteListSheetContainer } from './note-list-sheet.container';

type Props = {
    readonly list: NoteListViewModel;
    readonly collaborationUrl: string;
};

// Decision 0077: a list is a note with boxes, written at two in the editor of the notes (text, titles, boxes struck
// through in place); the header keeps its emoji, for whom it is, the other's presence (R32) and its « ⋯ ».
export function NoteListContainer({ list, collaborationUrl }: Props) {
    const documentGateway = useMemo(
        () => new HocuspocusNoteDocumentGateway(collaborationUrl),
        [collaborationUrl],
    );
    const { editor, isPartnerHere } = useNoteListScreen(documentGateway, list);
    const sheet = useNoteListSheet();
    return (
        <>
            <NoteListHeaderView
                list={list}
                isPartnerHere={isPartnerHere}
                onActions={sheet.open}
            />
            <NoteEditorView editor={editor} />
            <NoteListSheetContainer
                list={list}
                isOpen={sheet.isOpen}
                step={sheet.step}
                opening={sheet.opening}
                onGoTo={sheet.goTo}
                onClose={sheet.close}
            />
        </>
    );
}
