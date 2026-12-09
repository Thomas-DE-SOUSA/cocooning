import {
    A_GROCERY_LIST,
    A_NOTE_LIST_INDEX,
} from '@cocooning/couple-client-business-logic/testing';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { fail, ok } from '@cocooning/shared-kernel/utils';
import { NoteListsStepEnum } from '../view-models/note-lists-screen.view-model';
import { presentNoteListsPage } from './note-lists-page.presenter';

const UNREACHABLE = {
    code: ApiErrorCodeEnum.NETWORK_ERROR,
    message: 'Unreachable',
    backendCode: null,
};

describe('Feature: « Nos listes » of the Lists tab (R28, decision 0077)', () => {
    it('keeps the order of the API, with each link, what is left and the private ones marked', () => {
        const page = presentNoteListsPage(ok(A_NOTE_LIST_INDEX));

        expect(page.viewModel).toEqual({
            step: NoteListsStepEnum.LISTS,
            lists: [
                {
                    noteId: A_GROCERY_LIST.noteId,
                    href: `/lists/${A_GROCERY_LIST.noteId}`,
                    title: 'Carrefour',
                    emoji: '🛒',
                    openItemCount: 3,
                    isPrivate: false,
                },
                expect.objectContaining({
                    title: 'Pharmacie',
                    openItemCount: 0,
                    isPrivate: true,
                }),
            ],
        });
    });

    it.each([
        [ApiErrorCodeEnum.UNAUTHORIZED, null, WebRouterEnum.ACCOUNT_SIGN_IN],
        [
            ApiErrorCodeEnum.NOT_FOUND,
            'NOTE_COUPLE_NOT_PAIRED',
            WebRouterEnum.COUPLE_PAIRING,
        ],
    ])('sends a %s refusal elsewhere', (code, backendCode, route) => {
        const error = { code, message: 'Refused', backendCode };
        expect(presentNoteListsPage(fail(error)).redirectTo).toBe(route);
    });

    it('says when the lists could not be read', () => {
        expect(presentNoteListsPage(fail(UNREACHABLE)).viewModel).toEqual({
            step: NoteListsStepEnum.UNAVAILABLE,
            error: UNREACHABLE,
        });
    });
});
