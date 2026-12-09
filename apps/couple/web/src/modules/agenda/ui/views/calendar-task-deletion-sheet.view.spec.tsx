import { Drawer } from '@cocooning/design-system';
import { fireEvent, render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { CalendarTaskDeletionSheetView } from './calendar-task-deletion-sheet.view';

type State = {
    readonly isPrivate: boolean;
    readonly isPending: boolean;
};

function renderSheet({ isPrivate, isPending }: State) {
    const events: string[] = [];
    render(
        <WithI18n>
            <Drawer open>
                <CalendarTaskDeletionSheetView
                    title="Arroser les plantes"
                    isPrivate={isPrivate}
                    isPending={isPending}
                    isBusy={isPending}
                    onConfirm={() => events.push('confirm')}
                    onKeep={() => events.push('keep')}
                />
            </Drawer>
        </WithI18n>,
    );
    return { events };
}

const button = (name: string) => screen.getByRole('button', { name });

describe('Feature: deleting a task held down in « À faire » (R19, decision 0062)', () => {
    it('asks once more for a shared task, which goes for both of us', () => {
        const { events } = renderSheet({ isPrivate: false, isPending: false });

        fireEvent.click(button('Supprimer pour nous deux'));
        fireEvent.click(button('Garder'));

        expect(
            screen.getByRole('dialog', {
                name: 'Supprimer « Arroser les plantes » ?',
            }),
        ).toBeTruthy();
        expect(
            screen.getByText(
                'Elle disparaît pour vous deux, avec ses jours cochés.',
            ),
        ).toBeTruthy();
        expect(events).toEqual(['confirm', 'keep']);
    });

    it('says « Supprimer » for a task only for me', () => {
        renderSheet({ isPrivate: true, isPending: false });

        expect(
            screen.getByText('Elle disparaît, avec ses jours cochés.'),
        ).toBeTruthy();
        expect(button('Supprimer').className).toContain('w-full');
        expect(
            screen.queryByRole('button', { name: 'Supprimer pour nous deux' }),
        ).toBeNull();
    });

    it('spins on the deletion while it runs, both buttons waiting', () => {
        renderSheet({ isPrivate: false, isPending: true });

        const confirm = button('Suppression en cours');

        expect(confirm.getAttribute('aria-busy')).toBe('true');
        expect(confirm.hasAttribute('disabled')).toBe(true);
        expect(button('Garder').hasAttribute('disabled')).toBe(true);
    });
});
