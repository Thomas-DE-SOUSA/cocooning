import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import type { NotificationPreferenceSwitch } from '../../view-models/notification-preferences.view-model';
import { NotificationPreferencesView } from './notification-preferences.view';

const SWITCHES: readonly NotificationPreferenceSwitch[] = [
    { category: 'MESSAGES', emoji: '💬', enabled: true, isPending: false },
    { category: 'AGENDA', emoji: '📅', enabled: true, isPending: false },
    { category: 'WISHLIST', emoji: '🎁', enabled: true, isPending: false },
    { category: 'OUTINGS', emoji: '📍', enabled: true, isPending: false },
    { category: 'GROCERIES', emoji: '🛒', enabled: false, isPending: false },
    { category: 'NOTES', emoji: '📝', enabled: true, isPending: true },
];

function renderCard() {
    const toggles: string[] = [];
    render(
        <WithI18n>
            <NotificationPreferencesView
                switches={SWITCHES}
                onToggle={(category, enabled) =>
                    toggles.push(`${category}:${enabled}`)
                }
            />
        </WithI18n>,
    );
    return toggles;
}

describe('Feature: R18, « Me prévenir quand ton âme sœur… » in the card « Notifications »', () => {
    it('shows one switch per category, in the order of the API, named by its category', () => {
        renderCard();

        expect(
            screen
                .getAllByRole('switch')
                .map((each) => each.getAttribute('aria-label')),
        ).toEqual([
            'Messages et photos',
            'Agenda',
            'Wishlist',
            'Dates',
            'Courses',
            'Listes et notes',
        ]);
        expect(
            screen.getByRole('heading', {
                name: 'Me prévenir quand ton âme sœur…',
            }),
        ).not.toBeNull();
    });

    it('says what stays secret and that it counts for both phones', () => {
        renderCard();

        expect(
            screen.getByText(/Vaut pour tes deux téléphones\./),
        ).not.toBeNull();
        expect(
            screen.getByText(
                '🔒 Jamais rien de ce que ton âme sœur garde pour soi.',
            ),
        ).not.toBeNull();
    });

    it('switches a category off with a tap on its switch', async () => {
        const toggles = renderCard();

        await userEvent.click(
            screen.getByRole('switch', { name: 'Messages et photos' }),
        );

        expect(toggles).toEqual(['MESSAGES:false']);
    });

    it('switches a category on with a tap on its name', async () => {
        const toggles = renderCard();

        await userEvent.click(screen.getByText('Courses'));

        expect(toggles).toEqual(['GROCERIES:true']);
    });

    it('shows the checked state and holds the switch being answered', () => {
        renderCard();

        expect(
            screen
                .getByRole('switch', { name: 'Courses' })
                .getAttribute('aria-checked'),
        ).toBe('false');
        expect(
            screen
                .getByRole('switch', { name: 'Listes et notes' })
                .hasAttribute('disabled'),
        ).toBe(true);
    });
});
