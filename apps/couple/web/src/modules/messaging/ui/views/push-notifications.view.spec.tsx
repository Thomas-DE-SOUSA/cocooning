import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import type { PushNotificationsStatus } from '../../view-models/push-notifications.view-model';
import { PushNotificationsView } from './push-notifications.view';

function renderRow(status: PushNotificationsStatus, isPending = false) {
    const taps: string[] = [];
    render(
        <WithI18n>
            <PushNotificationsView
                status={status}
                isPending={isPending}
                onTurnOn={() => taps.push('turnOn')}
                onTurnOff={() => taps.push('turnOff')}
            />
        </WithI18n>,
    );
    return taps;
}

describe('Feature: R11, « Sur ce téléphone » in the card « Notifications »', () => {
    it('shows a skeleton while the phone is read', () => {
        renderRow('CHECKING');

        expect(screen.getByText('Sur ce téléphone')).not.toBeNull();
        expect(
            screen.getByRole('status', {
                name: 'Lecture des réglages du téléphone',
            }),
        ).not.toBeNull();
        expect(screen.queryByRole('switch')).toBeNull();
    });

    it.each([
        [
            'UNSUPPORTED',
            "Installe Cocooning sur l'écran d'accueil pour recevoir les notifications.",
        ],
        [
            'BLOCKED',
            'Les notifications sont bloquées dans les réglages du téléphone.',
        ],
    ] as const)('explains %s without a switch', (status, text) => {
        renderRow(status);

        expect(screen.getByText(text)).not.toBeNull();
        expect(screen.queryByRole('switch')).toBeNull();
    });

    it('turns the notifications on with a tap on the row', async () => {
        const taps = renderRow('OFF');

        await userEvent.click(screen.getByText('Sur ce téléphone'));

        expect(taps).toEqual(['turnOn']);
    });

    it('says they are on and turns them off with a tap on the switch', async () => {
        const taps = renderRow('ON');

        expect(
            screen.getByText(
                'Les notifications sont activées sur ce téléphone.',
            ),
        ).not.toBeNull();
        await userEvent.click(
            screen.getByRole('switch', { name: 'Sur ce téléphone' }),
        );

        expect(taps).toEqual(['turnOff']);
    });

    it('holds the switch while the change runs', () => {
        renderRow('OFF', true);

        const phoneSwitch = screen.getByRole('switch');
        expect(phoneSwitch.hasAttribute('disabled')).toBe(true);
        expect(phoneSwitch.getAttribute('aria-busy')).toBe('true');
    });
});
