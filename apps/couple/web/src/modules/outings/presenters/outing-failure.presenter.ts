import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    type OutingFailureFollowUp,
    OutingFailureFollowUpEnum as FollowUp,
} from '../view-models/outing-command.view-model';

const STALE_CODES: readonly ApiError['code'][] = [
    ApiErrorCodeEnum.NOT_FOUND,
    ApiErrorCodeEnum.CONFLICT,
];

// Decision 0036: a refused session goes back to sign-in; a date the other changed meanwhile (deleted, done, made
// private) is read again.
export function resolveOutingFailureFollowUp(
    error: ApiError,
): OutingFailureFollowUp {
    if (error.code === ApiErrorCodeEnum.UNAUTHORIZED) return FollowUp.SIGN_IN;
    if (STALE_CODES.includes(error.code)) return FollowUp.REFRESH;
    return FollowUp.NONE;
}
