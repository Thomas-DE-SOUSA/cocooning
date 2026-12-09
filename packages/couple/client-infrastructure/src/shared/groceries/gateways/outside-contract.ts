import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';

// A groceries request that does not match its contract, refused before the call.
export const groceryRequestOutsideContract = (
    what: string,
): GroceryRefusal => ({
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: `${what} request does not match its contract`,
    backendCode: null,
    context: null,
});
