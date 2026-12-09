import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { ApiErrorCodeEnum } from '../../../shared/api-error';
import {
    type GroceryRefusal,
    remainingGroceryProductCountOf,
    takenGroceryProductIdOf,
} from './grocery-refusal';

const aRefusal = (
    backendCode: string,
    context: GroceryRefusal['context'],
): GroceryRefusal => ({
    code: ApiErrorCodeEnum.CONFLICT,
    message: 'Refused',
    backendCode,
    context,
});

const { GROCERY_PRODUCT_NAME_TAKEN, GROCERY_AISLE_NOT_EMPTY } =
    GroceriesExceptionCodeEnum;

describe('Feature: the context of a groceries refusal', () => {
    it('reads the product that already has the name (R6)', () => {
        expect(
            takenGroceryProductIdOf(
                aRefusal(GROCERY_PRODUCT_NAME_TAKEN, { productId: 'p1' }),
            ),
        ).toBe('p1');
    });

    it('reads how many products are left in the aisle (R8)', () => {
        expect(
            remainingGroceryProductCountOf(
                aRefusal(GROCERY_AISLE_NOT_EMPTY, { productCount: 3 }),
            ),
        ).toBe(3);
    });

    it.each([
        [
            'another refusal',
            aRefusal(GROCERY_AISLE_NOT_EMPTY, { productId: 'p1' }),
        ],
        ['no context', aRefusal(GROCERY_PRODUCT_NAME_TAKEN, null)],
        ['no product in it', aRefusal(GROCERY_PRODUCT_NAME_TAKEN, {})],
        [
            'a product that is not text',
            aRefusal(GROCERY_PRODUCT_NAME_TAKEN, { productId: 4 }),
        ],
    ])('finds no taken product in %s', (_label, refusal) => {
        expect(takenGroceryProductIdOf(refusal)).toBeNull();
    });

    it.each([
        [
            'another refusal',
            aRefusal(GROCERY_PRODUCT_NAME_TAKEN, { productCount: 2 }),
        ],
        [
            'a count that is not a number',
            aRefusal(GROCERY_AISLE_NOT_EMPTY, { productCount: 'two' }),
        ],
    ])('finds no count in %s', (_label, refusal) => {
        expect(remainingGroceryProductCountOf(refusal)).toBeNull();
    });
});
