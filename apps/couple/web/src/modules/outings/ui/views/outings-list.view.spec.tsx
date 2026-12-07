import type { OutingFilterChoice } from '@cocooning/couple-client-business-logic/outings';
import { AN_OUTING_LABEL_LIST } from '@cocooning/couple-client-business-logic/testing';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WithI18n } from '@/testing/with-i18n';
import type { OutingCard } from '../../view-models/outing-card.view-model';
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
) {
    const events: string[] = [];
    render(
        <WithI18n>
            <OutingsListView
                view={view}
                labels={AN_OUTING_LABEL_LIST.items}
                chips={chips}
                cards={cards}
                onOpenFilters={() => events.push('filters')}
                onRemoveChip={(choice) => events.push(`remove:${choice.group}`)}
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
});
