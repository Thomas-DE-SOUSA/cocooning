import type { ChangePasswordForm } from '@cocooning/couple-client-business-logic/authentication';
import { Drawer } from '@cocooning/design-system';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import { usePasswordChangeForm } from '../../hooks/use-password-change-form';
import { PasswordChangeSheetView } from './password-change-sheet.view';

function PasswordChangeHarness({
    isPending,
    events,
}: {
    readonly isPending: boolean;
    readonly events: (ChangePasswordForm | 'cancel')[];
}) {
    const form = usePasswordChangeForm();
    return (
        <Drawer open>
            <PasswordChangeSheetView
                form={form}
                viewModel={{
                    isPending,
                    onCancel: () => events.push('cancel'),
                    onSubmit: (values) => events.push(values),
                }}
            />
        </Drawer>
    );
}

function renderSheet(isPending = false) {
    const events: (ChangePasswordForm | 'cancel')[] = [];
    render(
        <WithI18n>
            <PasswordChangeHarness
                isPending={isPending}
                events={events}
            />
        </WithI18n>,
    );
    return { events, user: userEvent.setup() };
}

const currentField = () => screen.getByLabelText('Mot de passe actuel');
const newField = () => screen.getByLabelText('Nouveau mot de passe');
const confirmationField = () =>
    screen.getByLabelText('Confirmer le nouveau mot de passe');
const submitButton = () =>
    screen.getByRole('button', { name: 'Changer le mot de passe' });

describe('Feature: the « Mot de passe » sheet (R8)', () => {
    describe('Scenario: filled in', () => {
        it('submits the current password and the new one confirmed', async () => {
            const { events, user } = renderSheet();

            await user.type(currentField(), 'correct horse battery');
            await user.type(newField(), 'staple battery horse');
            await user.type(confirmationField(), 'staple battery horse');
            await user.click(submitButton());

            await waitFor(() =>
                expect(events).toEqual([
                    {
                        currentPassword: 'correct horse battery',
                        newPassword: 'staple battery horse',
                        newPasswordConfirmation: 'staple battery horse',
                    },
                ]),
            );
        });
    });

    describe('Scenario: a short and unconfirmed new password', () => {
        it('shows each error under its field and submits nothing', async () => {
            const { events, user } = renderSheet();

            await user.type(newField(), 'short');
            await user.type(confirmationField(), 'other');
            await user.click(submitButton());

            expect(
                (await screen.findAllByRole('alert')).map((e) => e.textContent),
            ).toEqual([
                'Tape ton mot de passe actuel.',
                '12 caractères au moins.',
                'Les deux mots de passe ne sont pas les mêmes.',
            ]);
            expect(events).toEqual([]);
        });
    });

    describe('Scenario: autofill on the phone', () => {
        it('marks the fields for the password managers', () => {
            renderSheet();

            expect(currentField().getAttribute('autocomplete')).toBe(
                'current-password',
            );
            expect(newField().getAttribute('autocomplete')).toBe(
                'new-password',
            );
            expect(confirmationField().getAttribute('type')).toBe('password');
            expect(
                screen.getByText(
                    'Tes autres téléphones seront déconnectés ; celui-ci reste connecté.',
                ),
            ).toBeTruthy();
        });
    });

    describe('Scenario: cancelled', () => {
        it('closes without submitting', async () => {
            const { events, user } = renderSheet();

            await user.click(screen.getByRole('button', { name: 'Annuler' }));

            expect(events).toEqual(['cancel']);
        });
    });

    describe('Scenario: a change in progress', () => {
        it('disables the button and announces the wait', () => {
            renderSheet(true);

            const button = screen.getByRole('button', {
                name: 'Changement du mot de passe en cours',
            });
            expect(button.hasAttribute('disabled')).toBe(true);
        });
    });
});
