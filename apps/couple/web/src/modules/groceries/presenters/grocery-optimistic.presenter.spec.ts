import { A_PARTNER_GROCERY_LIST } from '@cocooning/couple-client-business-logic/testing';
import type { GroceryListResponse } from '@cocooning/couple-contract/groceries';
import {
    applyGroceryToggles,
    withGroceryProductMissing,
} from './grocery-optimistic.presenter';

const missingOf = (list: GroceryListResponse, productId: string) =>
    list.aisles
        .flatMap(({ products }) => products)
        .find((product) => product.productId === productId)?.missing;

describe('Feature: a gesture shows before the API answers (R2)', () => {
    it('keeps the list as read when nothing is on its way', () => {
        expect(applyGroceryToggles(A_PARTNER_GROCERY_LIST, {})).toBe(
            A_PARTNER_GROCERY_LIST,
        );
    });

    it('shows the gestures on their way on top of the list read', () => {
        const list = applyGroceryToggles(A_PARTNER_GROCERY_LIST, {
            'p-lait': false,
            'p-deodorant': true,
        });

        expect(missingOf(list, 'p-lait')).toBe(false);
        expect(missingOf(list, 'p-deodorant')).toBe(true);
        expect(missingOf(list, 'p-beurre')).toBe(false);
    });

    it('writes an accepted gesture into the list until the next reading', () => {
        const list = withGroceryProductMissing(
            A_PARTNER_GROCERY_LIST,
            'p-gel',
            true,
        );

        expect(missingOf(list, 'p-gel')).toBe(true);
        expect(missingOf(A_PARTNER_GROCERY_LIST, 'p-gel')).toBe(false);
    });
});
