import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';

const GONE_CODES: readonly ApiError['code'][] = [
    ApiErrorCodeEnum.NOT_FOUND,
    ApiErrorCodeEnum.VALIDATION_ERROR,
];

// Decision 0036: a refused session goes back to sign-in, a couple not formed to pairing; a page whose date is gone, or
// is a private date of the other (R1), goes back to its list when it has one. null: stay, unavailable.
export function redirectOfRefusal(
    error: ApiError,
    goneHref: string | null,
): string | null {
    if (error.code === ApiErrorCodeEnum.UNAUTHORIZED) {
        return WebRouterEnum.ACCOUNT_SIGN_IN;
    }
    if (
        error.backendCode === OutingsExceptionCodeEnum.OUTING_COUPLE_NOT_PAIRED
    ) {
        return WebRouterEnum.COUPLE_PAIRING;
    }
    if (goneHref !== null && GONE_CODES.includes(error.code)) return goneHref;
    return null;
}
