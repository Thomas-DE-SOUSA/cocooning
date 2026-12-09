import { render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import type { NoteListCard } from '../../view-models/note-lists-screen.view-model';
import { NoteListsHomeView } from './note-lists-home.view';

const A_CARD = (
    title: string,
    openItemCount: number,
    isPrivate = false,
): NoteListCard => ({
    noteId: title,
    href: `/lists/${title}`,
    title,
    emoji: null,
    openItemCount,
    isPrivate,
});

function renderHome(lists: readonly NoteListCard[]) {
    render(
        <WithI18n>
            <NoteListsHomeView lists={lists} />
        </WithI18n>,
    );
}

describe('Feature: « Nos listes » of the Lists tab (R28, decision 0077)', () => {
    it('shows every list with what is left to do', () => {
        renderHome([A_CARD('Noël', 4), A_CARD('Valise', 0)]);

        expect(
            screen.getByRole('heading', { name: 'Nos listes' }),
        ).toBeTruthy();
        expect(
            screen.getByRole('link', { name: /Noël/ }).getAttribute('href'),
        ).toBe('/lists/Noël');
        expect(
            screen.getByRole('link', { name: /Noël/ }).textContent,
        ).toContain('4 à faire');
        expect(
            screen.getByRole('link', { name: /Valise/ }).textContent,
        ).toContain('Tout est fait');
    });

    it('marks a list rien que pour moi with a padlock', () => {
        renderHome([A_CARD('Cadeaux', 1, true), A_CARD('Noël', 2)]);

        expect(
            screen.getByRole('link', { name: /Cadeaux/ }).textContent,
        ).toContain('À moi');
        expect(
            screen.getByRole('link', { name: /Noël/ }).textContent,
        ).not.toContain('À moi');
    });

    it('invites to create the first list', () => {
        renderHome([]);

        expect(screen.getByText(/Pas encore de liste/)).toBeTruthy();
    });
});
