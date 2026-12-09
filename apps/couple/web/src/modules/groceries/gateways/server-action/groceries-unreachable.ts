import type { GroceryRefusal } from '@cocooning/couple-client-business-logic/groceries';
import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';

export const GROCERIES_UNREACHABLE: GroceryRefusal = {
    code: ApiErrorCodeEnum.NETWORK_ERROR,
    message: 'Groceries server action unreachable',
    backendCode: null,
    context: null,
};
