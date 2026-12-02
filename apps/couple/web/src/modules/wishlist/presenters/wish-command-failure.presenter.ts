import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    type WishCommandFailureFollowUp,
    WishCommandFailureFollowUpEnum as FollowUp,
} from '../view-models/wish-command.view-model';

const STALE_WISH_CODES: readonly ApiError['code'][] = [
    ApiErrorCodeEnum.NOT_FOUND,
    ApiErrorCodeEnum.FORBIDDEN,
    ApiErrorCodeEnum.CONFLICT,
];

// Decision 0036: a refused session goes back to sign-in; a wish the other changed meanwhile (set aside, deleted, claimed
// by nobody else) is read again. WISH_LABEL_LIMIT_REACHED is a CONFLICT too: reading again only shows the same labels.
export function resolveWishCommandFailureFollowUp(
    error: ApiError,
): WishCommandFailureFollowUp {
    if (error.code === ApiErrorCodeEnum.UNAUTHORIZED) return FollowUp.SIGN_IN;
    if (STALE_WISH_CODES.includes(error.code)) return FollowUp.REFRESH;
    return FollowUp.NONE;
}
