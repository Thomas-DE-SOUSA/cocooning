import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    type GroceryFailureFollowUp,
    GroceryFailureFollowUpEnum,
} from '../view-models/grocery-command.view-model';

// Gone (deleted by the other) or changed meanwhile: reading the list again shows the truth.
const READ_AGAIN: readonly ApiError['code'][] = [
    ApiErrorCodeEnum.NOT_FOUND,
    ApiErrorCodeEnum.CONFLICT,
];

export function resolveGroceryFailureFollowUp(
    error: ApiError,
): GroceryFailureFollowUp {
    if (error.code === ApiErrorCodeEnum.UNAUTHORIZED) {
        return GroceryFailureFollowUpEnum.SIGN_IN;
    }
    if (READ_AGAIN.includes(error.code)) {
        return GroceryFailureFollowUpEnum.REFRESH;
    }
    return GroceryFailureFollowUpEnum.NONE;
}
