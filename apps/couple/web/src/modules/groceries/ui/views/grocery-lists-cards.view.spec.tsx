import { render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { GroceryListsCardsView } from './grocery-lists-cards.view';

describe('Feature: the two grocery cards of the Lists tab (R1, R3)', () => {
    it('shows « Chez nous » and « Chez moi », what is to buy and for whom', () => {
        render(
            <WithI18n>
                <GroceryListsCardsView
                    cards={[
                        {
                            kind: 'HOME',
                            href: '/lists/groceries/HOME',
                            missingCount: 4,
                        },
                        {
                            kind: 'MINE',
                            href: '/lists/groceries/MINE',
                            missingCount: 0,
                        },
                    ]}
                />
            </WithI18n>,
        );

        expect(screen.getByRole('heading', { name: 'Courses' })).toBeTruthy();
        const home = screen.getByRole('link', { name: /Chez nous/ });
        expect(home.getAttribute('href')).toBe('/lists/groceries/HOME');
        expect(home.textContent).toContain('4 à acheter');
        expect(home.textContent).toContain('À nous deux');
        const mine = screen.getByRole('link', { name: /Chez moi/ });
        expect(mine.textContent).toContain('Rien à acheter');
        expect(mine.textContent).toContain("Rien qu'à moi");
    });
});
