import type { OutingFilterChoice } from '@cocooning/couple-client-business-logic/outings';
import { AN_OUTING_LABEL_LIST } from '@cocooning/couple-client-business-logic/testing';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import type { OutingCard } from '../../view-models/outing-card.view-model';
import type { OutingsAroundMePresentation } from '../../view-models/outings-map.view-model';
import { DA_MIMMO_CARD, ORANGERIE_CARD } from './__tests__/outing-cards';
import { OutingsListView } from './outings-list.view';

const TEN: OutingFilterChoice = {
    group: 'AREA',
    area: { kind: 'PARIS_DISTRICT', district: 10 },
};

function renderList(
    cards: readonly OutingCard[],
    chips: readonly OutingFilterChoice[] = [],
    view: 'OURS' | 'MINE' = 'OURS',
    aroundMe: OutingsAroundMePresentation | null = null,
) {
    const events: string[] = [];
    render(
        <WithI18n>
            <OutingsListView
                view={view}
                labels={AN_OUTING_LABEL_LIST.items}
                chips={chips}
                cards={cards}
                aroundMe={aroundMe}
                onOpenFilters={() => events.push('filters')}
                onRemoveChip={(choice) => events.push(`remove:${choice.group}`)}
                onStopAroundMe={() => events.push('stopAroundMe')}
            />
        </WithI18n>,
    );
    return { events, user: userEvent.setup() };
}

describe('Feature: « Nos dates » and « Mes dates » (R1, R3, R4, R10, R11)', () => {
    it('shows each date with its area, cuisine, price, label and who added it, linked to its page', () => {
        renderList([DA_MIMMO_CARD]);

        const card = screen.getByRole('link', { name: /Da Mimmo/ });
        expect(card.getAttribute('href')).toBe('/dates/da-mimmo');
        expect(within(card).getByText('Paris 10e · Italien')).toBeTruthy();
        expect(within(card).getByText('€€')).toBeTruthy();
        expect(
            within(card).getByText('Restaurant · ajouté par ton âme sœur'),
        ).toBeTruthy();
    });

    it('writes the first district apart and says nothing of the author of a private date', () => {
        renderList([ORANGERIE_CARD], [], 'MINE');

        const card = screen.getByRole('link', { name: /Orangerie/ });
        expect(within(card).getByText('Paris 1er')).toBeTruthy();
        expect(within(card).getByText('Expo')).toBeTruthy();
    });

    it('R11: counts the filters on their button and removes a chip with one touch', async () => {
        const { events, user } = renderList([DA_MIMMO_CARD], [TEN]);

        await user.click(screen.getByRole('button', { name: 'Filtres · 1' }));
        await user.click(
            screen.getByRole('button', { name: 'Retirer le filtre Paris 10e' }),
        );

        expect(events).toEqual(['filters', 'remove:AREA']);
    });

    it('says the list is empty', () => {
        renderList([]);
        expect(screen.getByText(/Pas encore de date à deux/)).toBeTruthy();
    });

    it('says the filters leave no date', () => {
        renderList([], [TEN]);
        expect(screen.getByText('Aucun date avec ces filtres.')).toBeTruthy();
    });

    it('R16: sorts around me with the distance of each date, the nearest filled, then those without an address', async () => {
        const withoutAddress: OutingCard = {
            ...ORANGERIE_CARD,
            outingId: 'etretat',
            name: 'Week-end à Étretat',
            latitude: null,
            longitude: null,
        };
        const { events, user } = renderList(
            [DA_MIMMO_CARD, ORANGERIE_CARD, withoutAddress],
            [],
            'OURS',
            {
                nearby: [
                    {
                        card: ORANGERIE_CARD,
                        distance: { unit: 'METERS', value: '450' },
                        isNearest: true,
                    },
                    {
                        card: DA_MIMMO_CARD,
                        distance: { unit: 'KILOMETERS', value: '1,2' },
                        isNearest: false,
                    },
                ],
                withoutPosition: [withoutAddress],
            },
        );

        const nearby = screen.getByRole('region', {
            name: 'Du plus proche au plus loin de toi',
        });
        const links = within(nearby).getAllByRole('link');
        expect(links.map((link) => link.textContent)).toEqual([
            expect.stringMatching(/Orangerie.*à 450 m$/),
            expect.stringMatching(/Da Mimmo.*à 1,2 km$/),
        ]);
        const elsewhere = screen.getByRole('region', {
            name: 'Sans adresse précise',
        });
        expect(within(elsewhere).getByText('Week-end à Étretat')).toBeTruthy();

        await user.click(
            screen.getByRole('button', { name: 'Retirer « Autour de moi »' }),
        );
        expect(events).toEqual(['stopAroundMe']);
    });
});
