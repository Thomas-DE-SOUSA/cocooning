import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import { PasswordChangeButtonView } from './password-change-button.view';

describe('Feature: the button that opens the « Mot de passe » sheet (R8)', () => {
    it('opens the sheet on a tap', async () => {
        const taps: string[] = [];
        render(
            <WithI18n>
                <PasswordChangeButtonView onOpen={() => taps.push('open')} />
            </WithI18n>,
        );

        await userEvent.click(
            screen.getByRole('button', { name: 'Changer mon mot de passe' }),
        );

        expect(taps).toEqual(['open']);
    });
});
