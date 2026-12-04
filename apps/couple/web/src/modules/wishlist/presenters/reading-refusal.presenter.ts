import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';

const GONE_CODES: readonly ApiError['code'][] = [
    ApiErrorCodeEnum.NOT_FOUND,
    ApiErrorCodeEnum.VALIDATION_ERROR,
];

// Decision 0036: a refused session goes back to sign-in, a couple not formed to pairing (R1); a page whose wish or idea
// is gone, of another couple or of the other partner (R13), goes back to its list when it has one. null: stay, unavailable.
export function redirectOfRefusal(
    error: ApiError,
    goneHref: string | null,
): string | null {
    if (error.code === ApiErrorCodeEnum.UNAUTHORIZED) {
        return WebRouterEnum.ACCOUNT_SIGN_IN;
    }
    if (
        error.backendCode === WishlistExceptionCodeEnum.WISH_COUPLE_NOT_PAIRED
    ) {
        return WebRouterEnum.COUPLE_PAIRING;
    }
    if (goneHref !== null && GONE_CODES.includes(error.code)) return goneHref;
    return null;
}
