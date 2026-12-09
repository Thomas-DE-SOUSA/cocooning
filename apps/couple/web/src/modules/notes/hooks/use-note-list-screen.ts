import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useRefreshOnReturn } from '@/shared/application/refresh/use-refresh-on-return';
import { NOTE_LISTS_NAMESPACE } from '../data/note-lists-i18n-namespaces';
import type { NoteDocumentGateway } from '../gateways/ports/note-document.gateway';
import type { NoteListViewModel } from '../view-models/note-list-page.view-model';
import { useListDocument } from './use-list-document';
import { useNoteEditor } from './use-note-editor';

// Composition hook of the page of a list (decision 0077): its shared document, written in the editor of the notes,
// and whether the other partner is in it (R32). A list withdrawn from this partner is read again, and the page then
// goes back to the Lists tab (R4, R5).
export function useNoteListScreen(
    gateway: NoteDocumentGateway,
    list: NoteListViewModel,
) {
    const { t } = useTranslation(NOTE_LISTS_NAMESPACE);
    const router = useRouter();
    const refresh = useCallback(() => router.refresh(), [router]);
    useRefreshOnReturn(refresh);
    const { document, isPartnerHere } = useListDocument({
        gateway,
        noteId: list.noteId,
        viewerId: list.viewerId,
        onLost: refresh,
    });
    const editor = useNoteEditor(document, t('editor.label'));
    return { editor, isPartnerHere };
}
