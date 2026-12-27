import {
    A_PARTNER_GROCERY_LIST,
    A_HYGIENE_GROCERY_AISLE,
} from '../../../testing/groceries-fixtures';
import { GroceryListFilterEnum } from './grocery-list-filter';
import {
    moveGroceryAisle,
    presentGroceryAisles,
} from './grocery-aisles-presentation';

describe('Feature: the aisles screen (R7, R8)', () => {
    it('lists the aisles in order with their product count and chips', () => {
        const [fresh, hygiene] = presentGroceryAisles(A_PARTNER_GROCERY_LIST);
        expect(fresh).toEqual(
            expect.objectContaining({
                name: 'Produits frais',
                productCount: 3,
            }),
        );
        expect(fresh?.products.map(({ name }) => name)).toEqual([
            'Beurre',
            'Lait',
            'Œufs',
        ]);
        expect(hygiene).toEqual({
            aisleId: A_HYGIENE_GROCERY_AISLE.aisleId,
            name: 'Hygiène',
            productCount: 2,
            products: [
                { productId: 'p-deodorant', name: 'Déodorant' },
                { productId: 'p-gel', name: 'Gel douche' },
            ],
        });
    });

    it.each([
        ['down', 'a', 2, ['b', 'c', 'a', 'd']],
        ['up', 'd', 0, ['d', 'a', 'b', 'c']],
        ['past the end', 'b', 9, ['a', 'c', 'd', 'b']],
        ['before the start', 'c', -1, ['c', 'a', 'b', 'd']],
        ['unknown', 'z', 0, ['a', 'b', 'c', 'd']],
    ])(
        'gives the whole order after moving an aisle %s',
        (_label, id, to, order) => {
            expect(moveGroceryAisle(['a', 'b', 'c', 'd'], id, to)).toEqual(
                order,
            );
        },
    );

    it('lists the two segments of a list', () => {
        expect(GroceryListFilterEnum).toEqual({ ALL: 'ALL', TO_BUY: 'TO_BUY' });
    });
});
