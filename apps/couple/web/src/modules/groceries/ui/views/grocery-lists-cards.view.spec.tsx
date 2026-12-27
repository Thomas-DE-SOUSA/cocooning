import { render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { GroceryListsCardsView } from './grocery-lists-cards.view';

describe('Feature: the two grocery cards of the Lists tab (R1, R3)', () => {
    it('shows « Chez moi » and « Chez mon âme sœur », what is to buy and whose home it is', () => {
        render(
            <WithI18n>
                <GroceryListsCardsView
                    cards={[
                        {
                            kind: 'MINE',
                            href: '/lists/groceries/MINE',
                            missingCount: 0,
                        },
                        {
                            kind: 'PARTNER',
                            href: '/lists/groceries/PARTNER',
                            missingCount: 4,
                        },
                    ]}
                />
            </WithI18n>,
        );

        expect(screen.getByRole('heading', { name: 'Courses' })).toBeTruthy();
        const theirs = screen.getByRole('link', { name: /Chez mon âme sœur/ });
        expect(theirs.getAttribute('href')).toBe('/lists/groceries/PARTNER');
        expect(theirs.textContent).toContain('4 à acheter');
        expect(theirs.textContent).toContain('Sa maison');
        const mine = screen.getByRole('link', { name: /Chez moi/ });
        expect(mine.textContent).toContain('Rien à acheter');
        expect(mine.textContent).toContain('Ma maison');
    });
});
