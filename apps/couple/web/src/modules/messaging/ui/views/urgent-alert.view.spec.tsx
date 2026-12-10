import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import type { UrgentAlertButton } from '../../view-models/urgent-alert.view-model';
import { UrgentAlertView } from './urgent-alert.view';

function renderButton(button: UrgentAlertButton) {
    const taps: string[] = [];
    render(
        <WithI18n>
            <UrgentAlertView
                button={button}
                onSend={() => taps.push('send')}
            />
        </WithI18n>,
    );
    return taps;
}

describe('Feature: R19, R20, the button Urgence of the card « Notifications »', () => {
    it('sends the urgent alert with one touch, and says what it does', async () => {
        const taps = renderButton({ step: 'READY' });

        await userEvent.click(
            screen.getByRole('button', { name: '🚨 Urgence' }),
        );

        expect(taps).toEqual(['send']);
        expect(
            screen.getByText(
                'Fait vibrer le téléphone de ton âme sœur, même si ses notifications sont coupées dans « Nous ».',
            ),
        ).not.toBeNull();
    });

    it('shows a spinner on a disabled button while sending', () => {
        renderButton({ step: 'SENDING' });

        expect(screen.getByRole('button').hasAttribute('disabled')).toBe(true);
        expect(
            screen.getByRole('status', { name: "Envoi de l'urgence" }),
        ).not.toBeNull();
    });

    it('counts the seconds left on a disabled button', async () => {
        const taps = renderButton({ step: 'WAITING', secondsLeft: 7 });

        const button = screen.getByRole('button', {
            name: 'Envoyée · encore 7 s',
        });
        await userEvent.click(button);

        expect(button.hasAttribute('disabled')).toBe(true);
        expect(taps).toEqual([]);
    });
});
