import { fireEvent, render, screen } from '@testing-library/react';
import { SheetDeletion } from './sheet-deletion';

const LABELS = {
    ask: 'Supprimer la tâche',
    confirm: 'Supprimer pour nous deux',
    deleting: 'Suppression en cours',
    keep: 'Garder',
};

type State = {
    readonly isDeletionAsked: boolean;
    readonly isPending: boolean;
};

function renderDeletion({ isDeletionAsked, isPending }: State) {
    const events: string[] = [];
    render(
        <SheetDeletion
            labels={LABELS}
            isPending={isPending}
            isBusy={isPending}
            isDeletionAsked={isDeletionAsked}
            onAskDeletion={() => events.push('ask')}
            onConfirmDeletion={() => events.push('confirm')}
            onKeep={() => events.push('keep')}
        />,
    );
    return { events };
}

const button = (name: string) => screen.getByRole('button', { name });

describe('Feature: deleting from an agenda sheet (R9, R19)', () => {
    it('asks with a full-width outline button in the destructive colour', () => {
        const { events } = renderDeletion({
            isDeletionAsked: false,
            isPending: false,
        });

        fireEvent.click(button('Supprimer la tâche'));

        expect(button('Supprimer la tâche').className).toContain('w-full');
        expect(button('Supprimer la tâche').className).toContain(
            'text-destructive',
        );
        expect(screen.queryByRole('button', { name: 'Garder' })).toBeNull();
        expect(events).toEqual(['ask']);
    });

    it('then offers « Supprimer pour nous deux » above « Garder », both full width', () => {
        const { events } = renderDeletion({
            isDeletionAsked: true,
            isPending: false,
        });

        const buttons = screen.getAllByRole('button');
        const confirm = button('Supprimer pour nous deux');
        const keep = button('Garder');
        fireEvent.click(confirm);
        fireEvent.click(keep);

        expect(buttons).toEqual([confirm, keep]);
        expect(confirm.textContent).toBe('Supprimer pour nous deux');
        expect(keep.textContent).toBe('Garder');
        expect(confirm.className).toContain('w-full');
        expect(keep.className).toContain('w-full');
        expect(events).toEqual(['confirm', 'keep']);
    });

    it('spins on the confirmation while the deletion runs, both buttons waiting', () => {
        renderDeletion({ isDeletionAsked: true, isPending: true });

        const confirm = button('Suppression en cours');

        expect(confirm.getAttribute('aria-busy')).toBe('true');
        expect(confirm.hasAttribute('disabled')).toBe(true);
        expect(button('Garder').hasAttribute('disabled')).toBe(true);
    });
});
