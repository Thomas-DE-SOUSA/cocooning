import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { PasswordChangeFailureEnum as Failure } from '../view-models/password-change.view-model';
import { resolvePasswordChangeFailure } from './password-change-failure.presenter';

const aRefusal = (
    code: ApiError['code'],
    backendCode: string | null,
): ApiError => ({ code, message: 'Refused', backendCode });

describe('Feature: where a refused password change is shown (R8)', () => {
    it.each([
        [
            'a wrong current password under its field',
            aRefusal(
                ApiErrorCodeEnum.UNAUTHORIZED,
                'AUTHENTICATION_CREDENTIALS_INVALID',
            ),
            Failure.CURRENT_PASSWORD,
        ],
        [
            'the same password under the new one',
            aRefusal(
                ApiErrorCodeEnum.VALIDATION_ERROR,
                'AUTHENTICATION_PASSWORD_UNCHANGED',
            ),
            Failure.NEW_PASSWORD,
        ],
        [
            'a weak password under the new one',
            aRefusal(
                ApiErrorCodeEnum.VALIDATION_ERROR,
                'AUTHENTICATION_PASSWORD_TOO_WEAK',
            ),
            Failure.NEW_PASSWORD,
        ],
        [
            'a session gone on the sign-in screen',
            aRefusal(
                ApiErrorCodeEnum.UNAUTHORIZED,
                'AUTHENTICATION_SESSION_INVALID',
            ),
            Failure.SIGN_IN,
        ],
        [
            'too many attempts in a toast',
            aRefusal(
                ApiErrorCodeEnum.UNKNOWN,
                'AUTHENTICATION_TOO_MANY_ATTEMPTS',
            ),
            Failure.TOAST,
        ],
        [
            'a network error in a toast',
            aRefusal(ApiErrorCodeEnum.NETWORK_ERROR, null),
            Failure.TOAST,
        ],
    ])('shows %s', (_, error, failure) => {
        expect(resolvePasswordChangeFailure(error)).toBe(failure);
    });
});
