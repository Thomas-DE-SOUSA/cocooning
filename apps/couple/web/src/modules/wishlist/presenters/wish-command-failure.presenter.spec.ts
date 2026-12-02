import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { WishCommandFailureFollowUpEnum as FollowUp } from '../view-models/wish-command.view-model';
import { resolveWishCommandFailureFollowUp } from './wish-command-failure.presenter';

const aRefusal = (
    code: (typeof ApiErrorCodeEnum)[keyof typeof ApiErrorCodeEnum],
) => ({ code, message: 'Refused', backendCode: null });

describe('Feature: what follows a refused command on a wish', () => {
    it.each([
        [ApiErrorCodeEnum.UNAUTHORIZED, FollowUp.SIGN_IN],
        [ApiErrorCodeEnum.NOT_FOUND, FollowUp.REFRESH],
        [ApiErrorCodeEnum.FORBIDDEN, FollowUp.REFRESH],
        [ApiErrorCodeEnum.CONFLICT, FollowUp.REFRESH],
        [ApiErrorCodeEnum.VALIDATION_ERROR, FollowUp.NONE],
        [ApiErrorCodeEnum.NETWORK_ERROR, FollowUp.NONE],
    ])('answers %s with %s', (code, followUp) => {
        expect(resolveWishCommandFailureFollowUp(aRefusal(code))).toBe(
            followUp,
        );
    });
});
