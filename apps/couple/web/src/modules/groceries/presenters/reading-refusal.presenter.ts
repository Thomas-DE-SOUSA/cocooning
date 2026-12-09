import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { GroceriesExceptionCodeEnum } from '@cocooning/couple-contract/groceries';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';

// Decision 0036: a refused session goes back to sign-in, a couple not formed to pairing (R1). null: stay, unavailable.
export function redirectOfRefusal(error: ApiError): string | null {
    if (error.code === ApiErrorCodeEnum.UNAUTHORIZED) {
        return WebRouterEnum.ACCOUNT_SIGN_IN;
    }
    if (
        error.backendCode ===
        GroceriesExceptionCodeEnum.GROCERY_COUPLE_NOT_PAIRED
    ) {
        return WebRouterEnum.COUPLE_PAIRING;
    }
    return null;
}
