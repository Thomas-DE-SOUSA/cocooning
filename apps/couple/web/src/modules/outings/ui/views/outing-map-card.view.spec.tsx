import { render, screen, within } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { DA_MIMMO_CARD } from './__tests__/outing-cards';
import { OutingMapCardView } from './outing-map-card.view';

describe('Feature: the card of a pin of the map (R15, R16)', () => {
    it('shows the date with its label, area and price, how far it is, and « Y aller » to its page', () => {
        render(
            <WithI18n>
                <OutingMapCardView
                    card={DA_MIMMO_CARD}
                    distance={{ unit: 'KILOMETERS', value: '1,2' }}
                />
            </WithI18n>,
        );

        const card = screen.getByRole('region', { name: 'Da Mimmo' });
        expect(
            within(card).getByText('Restaurant · Paris 10e · €€'),
        ).toBeTruthy();
        expect(within(card).getByText('à 1,2 km')).toBeTruthy();
        expect(
            within(card)
                .getByRole('link', { name: 'Y aller' })
                .getAttribute('href'),
        ).toBe('/dates/da-mimmo');
    });

    it('says no distance until the phone gave my position', () => {
        render(
            <WithI18n>
                <OutingMapCardView
                    card={DA_MIMMO_CARD}
                    distance={null}
                />
            </WithI18n>,
        );

        expect(screen.queryByText(/^à /)).toBeNull();
    });
});
