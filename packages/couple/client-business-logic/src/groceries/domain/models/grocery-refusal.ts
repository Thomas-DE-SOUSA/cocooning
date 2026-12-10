import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import type { ApiRefusal } from '../../../shared/api-refusal';

// A refusal with its context: the product that already has the name (R6), the products left in an aisle (R8).
export type GroceryRefusal = ApiRefusal;

const contextValueOf = (
    refusal: GroceryRefusal,
    code: string,
    key: string,
): string | number | null => {
    if (refusal.backendCode !== code || refusal.context === null) return null;
    return refusal.context[key] ?? null;
};

// R6: the product of the couple that already has this name, for the screen to offer it instead.
export const takenGroceryProductIdOf = (
    refusal: GroceryRefusal,
): string | null => {
    const code = GroceriesExceptionCodeEnum.GROCERY_PRODUCT_NAME_TAKEN;
    const productId = contextValueOf(refusal, code, 'productId');
    return typeof productId === 'string' ? productId : null;
};

// R8: how many products are still in the aisle the partner tried to delete.
export const remainingGroceryProductCountOf = (
    refusal: GroceryRefusal,
): number | null => {
    const code = GroceriesExceptionCodeEnum.GROCERY_AISLE_NOT_EMPTY;
    const productCount = contextValueOf(refusal, code, 'productCount');
    return typeof productCount === 'number' ? productCount : null;
};
