import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import {
    NoteExceptionCodeEnum,
    type NoteListResponse,
} from '@cocooning/couple-contract/notes';
import { NoteVisibilityEnum } from '@cocooning/couple-shared-kernel/enums';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import {
    type NoteListCard,
    type NoteListsPage,
    type NoteListsReading,
    NoteListsStepEnum,
} from '../view-models/note-lists-screen.view-model';
import { noteListHref } from './note-list-href.presenter';

const redirectTo = (route: string): NoteListsPage => ({
    redirectTo: route,
    viewModel: null,
});

const toCard = (list: NoteListResponse): NoteListCard => ({
    noteId: list.noteId,
    href: noteListHref(list.noteId),
    title: list.title,
    emoji: list.emoji,
    openItemCount: list.openItemCount,
    isPrivate: list.visibility === NoteVisibilityEnum.PRIVATE,
});

// R28, decision 0077: « Nos listes », common ones and mine together, in the order of the API (the most recently
// changed first). Decision 0036: a refused session goes back to sign-in; without a formed couple there are no lists.
export function presentNoteListsPage(reading: NoteListsReading): NoteListsPage {
    if (reading.success) {
        return {
            redirectTo: null,
            viewModel: {
                step: NoteListsStepEnum.LISTS,
                lists: reading.value.items.map(toCard),
            },
        };
    }
    const { error } = reading;
    if (error.code === ApiErrorCodeEnum.UNAUTHORIZED) {
        return redirectTo(WebRouterEnum.ACCOUNT_SIGN_IN);
    }
    if (error.backendCode === NoteExceptionCodeEnum.NOTE_COUPLE_NOT_PAIRED) {
        return redirectTo(WebRouterEnum.COUPLE_PAIRING);
    }
    return {
        redirectTo: null,
        viewModel: { step: NoteListsStepEnum.UNAVAILABLE, error },
    };
}
