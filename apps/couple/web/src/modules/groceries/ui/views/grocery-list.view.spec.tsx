import {
    type GroceryListFilter,
    GroceryListFilterEnum,
    NO_GROCERY_AISLE_FOLDS,
    presentGroceryList,
} from '@cocooning/couple-client-business-logic/groceries';
import { A_HOME_GROCERY_LIST } from '@cocooning/couple-client-business-logic/testing';
import { fireEvent, render, screen } from '@testing-library/react';
import { WithI18n } from '@/testing/with-i18n';
import { GroceryListHeader } from '../components/grocery-list-header';
import { GroceryListView } from './grocery-list.view';

function renderList(
    filter: GroceryListFilter,
    highlighted: string | null = null,
) {
    const events: string[] = [];
    render(
        <WithI18n>
            <GroceryListView
                presentation={presentGroceryList(
                    A_HOME_GROCERY_LIST,
                    filter,
                    NO_GROCERY_AISLE_FOLDS,
                )}
                filter={filter}
                highlightedProductId={highlighted}
                onFilter={(chosen) => events.push(`filter ${chosen}`)}
                onToggleFold={(aisle) => events.push(`fold ${aisle.name}`)}
                onToggleProduct={(product) =>
                    events.push(`toggle ${product.name}`)
                }
            />
        </WithI18n>,
    );
    return events;
}

describe('Feature: a grocery list by aisle (R2 to R4, R10)', () => {
    it('says what is to buy in each aisle, and folds an aisle where everything is there', () => {
        renderList(GroceryListFilterEnum.ALL);

        const fresh = screen.getByRole('button', { name: /Produits frais/ });
        expect(fresh.textContent).toContain('2 à acheter');
        expect(fresh.getAttribute('aria-expanded')).toBe('true');
        const hygiene = screen.getByRole('button', { name: /Hygiène/ });
        expect(hygiene.textContent).toContain('tout est là');
        expect(hygiene.getAttribute('aria-expanded')).toBe('false');
        expect(screen.queryByRole('button', { name: /Déodorant/ })).toBeNull();
    });

    it('shows a missing product to buy and one we have struck through, and toggles it on touch', () => {
        const events = renderList(GroceryListFilterEnum.ALL);

        expect(
            screen
                .getByRole('button', { name: 'Lait, il manque' })
                .getAttribute('aria-pressed'),
        ).toBe('false');
        fireEvent.click(screen.getByRole('button', { name: "Beurre, on l'a" }));
        fireEvent.click(screen.getByRole('button', { name: /Hygiène/ }));

        expect(events).toEqual(['toggle Beurre', 'fold Hygiène']);
    });

    it('marks the row the other just changed', () => {
        renderList(GroceryListFilterEnum.ALL, 'p-lait');

        expect(
            screen.getByRole('button', { name: 'Lait, il manque' }).textContent,
        ).toContain("Toi, à l'instant");
    });

    it('keeps only what is to buy under « À acheter »', () => {
        const events = renderList(GroceryListFilterEnum.TO_BUY);

        expect(screen.queryByRole('button', { name: /Beurre/ })).toBeNull();
        expect(screen.queryByRole('button', { name: /Hygiène/ })).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'Tout' }));

        expect(events).toEqual(['filter ALL']);
    });
});

describe('Feature: the head of a grocery list (R1, R10)', () => {
    it('names the list, says what is to buy, and who is here', () => {
        render(
            <WithI18n>
                <GroceryListHeader
                    kind="HOME"
                    missingCount={3}
                    isPartnerHere
                    backHref="/lists"
                    aislesHref="/lists/groceries/HOME/aisles"
                />
            </WithI18n>,
        );

        expect(
            screen.getByRole('heading', { level: 1, name: '🏠 Chez nous' }),
        ).toBeTruthy();
        expect(screen.getByText('3 à acheter')).toBeTruthy();
        expect(screen.getByRole('status').textContent).toBe(
            'Ton âme sœur est là',
        );
        expect(
            screen.getByRole('link', { name: 'Rayons' }).getAttribute('href'),
        ).toBe('/lists/groceries/HOME/aisles');
    });
});
