import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { AuthenticationExceptionCodeEnum } from '@cocooning/couple-contract/authentication';
import {
    type PasswordChangeFailure,
    PasswordChangeFailureEnum as Failure,
} from '../view-models/password-change.view-model';

const FIELD_FAILURES: Readonly<Record<string, PasswordChangeFailure>> = {
    [AuthenticationExceptionCodeEnum.AUTHENTICATION_CREDENTIALS_INVALID]:
        Failure.CURRENT_PASSWORD,
    [AuthenticationExceptionCodeEnum.AUTHENTICATION_PASSWORD_UNCHANGED]:
        Failure.NEW_PASSWORD,
    [AuthenticationExceptionCodeEnum.AUTHENTICATION_PASSWORD_TOO_WEAK]:
        Failure.NEW_PASSWORD,
};

// R8: a wrong current password is a 401 too (R3), shown under its field; any other 401 is a session gone (decision 0036).
export function resolvePasswordChangeFailure(
    error: ApiError,
): PasswordChangeFailure {
    const fieldFailure =
        error.backendCode === null ? null : FIELD_FAILURES[error.backendCode];
    if (fieldFailure) return fieldFailure;
    if (error.code === ApiErrorCodeEnum.UNAUTHORIZED) return Failure.SIGN_IN;
    return Failure.TOAST;
}
