import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import { GroceryListKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { NO_GROCERY_AISLE_FOLDS } from './grocery-aisle-folds.zod';
import { GroceryListFilterEnum } from './grocery-list-filter';
import { presentGroceryList } from './grocery-list-presentation';

const product = (productId: string, name: string, missing: boolean) => ({
    productId,
    name,
    missing,
    markedBy: null,
    markedAt: null,
});

// Counts left stale on purpose: the presenter counts the products itself.
const LIST: GroceryListResponse = {
    kind: GroceryListKindEnum.PARTNER,
    missingCount: 0,
    aisles: [
        {
            aisleId: 'fresh',
            name: 'Produits frais',
            missingCount: 0,
            products: [
                product('p3', 'Œufs', true),
                product('p2', 'Emmental', false),
                product('p1', 'Beurre', true),
                product('p0', 'beurre', false),
            ],
        },
        {
            aisleId: 'hygiene',
            name: 'Hygiène',
            missingCount: 5,
            products: [product('p4', 'Déodorant', false)],
        },
    ],
};

const namesOf = (aisle: { products: ReadonlyArray<{ productId: string }> }) =>
    aisle.products.map(({ productId }) => productId);

describe('Feature: a grocery list by aisle (R3, R4)', () => {
    it('shows every aisle, products by name in French order, counts from the products', () => {
        const shown = presentGroceryList(
            LIST,
            GroceryListFilterEnum.ALL,
            NO_GROCERY_AISLE_FOLDS,
        );
        expect(shown.kind).toBe(GroceryListKindEnum.PARTNER);
        expect(shown.missingCount).toBe(2);
        expect(shown.aisles.map(namesOf)).toEqual([
            ['p0', 'p1', 'p2', 'p3'],
            ['p4'],
        ]);
        expect(
            shown.aisles.map(({ missingCount, folded }) => [
                missingCount,
                folded,
            ]),
        ).toEqual([
            [2, false],
            [0, true],
        ]);
    });

    it('keeps only the missing products under « À acheter », and hides aisles where everything is there', () => {
        const shown = presentGroceryList(
            LIST,
            GroceryListFilterEnum.TO_BUY,
            NO_GROCERY_AISLE_FOLDS,
        );
        expect(shown.missingCount).toBe(2);
        expect(shown.aisles.map(namesOf)).toEqual([['p1', 'p3']]);
    });

    it('folds an aisle the partner folded on this phone', () => {
        const shown = presentGroceryList(LIST, GroceryListFilterEnum.ALL, {
            fresh: true,
            hygiene: false,
        });
        expect(shown.aisles.map(({ folded }) => folded)).toEqual([true, false]);
    });
});
