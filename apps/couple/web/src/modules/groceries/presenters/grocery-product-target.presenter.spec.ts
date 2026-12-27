import { A_PARTNER_GROCERY_LIST } from '@cocooning/couple-client-business-logic/testing';
import { GroceryProductSheetModeEnum } from '../view-models/grocery-aisles-screen.view-model';
import { groceryProductTargetOf } from './grocery-product-target.presenter';

describe('Feature: the product held down on a grocery list (R7)', () => {
    it('opens the product with its name and its aisle', () => {
        const hygiene = A_PARTNER_GROCERY_LIST.aisles[1];

        const target = groceryProductTargetOf(A_PARTNER_GROCERY_LIST, 'p-gel');

        expect(target).toEqual({
            mode: GroceryProductSheetModeEnum.EDIT,
            productId: 'p-gel',
            name: 'Gel douche',
            aisleId: hygiene?.aisleId,
        });
    });

    it('opens nothing for a product the list no longer has', () => {
        expect(
            groceryProductTargetOf(A_PARTNER_GROCERY_LIST, 'p-gone'),
        ).toBeNull();
    });
});
