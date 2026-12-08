import { render, screen, within } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { ORSAY_MEMORY } from './__tests__/outing-memory-cards';
import { OutingMemoryMapCardView } from './outing-memory-map-card.view';

describe('Feature: the card of a memory on the map (R12, R15)', () => {
    it('shows the memory with its label and area, the day we did it, and « Revoir » to its page', () => {
        render(
            <WithI18n>
                <OutingMemoryMapCardView memory={ORSAY_MEMORY} />
            </WithI18n>,
        );

        const card = screen.getByRole('region', { name: 'Musée d’Orsay' });
        expect(within(card).getByText('Expo · Paris 7e')).toBeTruthy();
        expect(
            within(card).getByText('Fait le samedi 22 novembre 2026'),
        ).toBeTruthy();
        expect(
            within(card)
                .getByRole('link', { name: 'Revoir' })
                .getAttribute('href'),
        ).toBe('/dates/orsay');
    });
});
