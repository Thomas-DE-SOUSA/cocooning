import 'server-only';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import {
    SESSION_COOKIE_NAME,
    type SignInResponse,
} from '@cocooning/couple-contract/authentication';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';

export type SessionCookie = {
    readonly name: string;
    readonly value: string;
    readonly options: {
        readonly httpOnly: true;
        readonly secure: boolean;
        readonly sameSite: 'lax';
        readonly path: string;
        readonly expires: Date;
    };
};

const ROOT_PATH = '/';

export const anAuthenticationError = (
    code: ApiError['code'],
    message: string,
): ApiError => ({ code, message, backendCode: null });

// Decision 0034: the token only lives in an HttpOnly cookie that expires with the session (sign-in and R8).
export function toSessionCookie(
    session: SignInResponse,
    secure: boolean,
): Result<SessionCookie, ApiError> {
    const expires = new Date(session.sessionExpiresAt);
    if (Number.isNaN(expires.getTime())) {
        return fail(
            anAuthenticationError(
                ApiErrorCodeEnum.INVALID_RESPONSE,
                'Session expiry is not a date',
            ),
        );
    }
    return ok({
        name: SESSION_COOKIE_NAME,
        value: session.sessionToken,
        options: {
            httpOnly: true,
            secure,
            sameSite: 'lax',
            path: ROOT_PATH,
            expires,
        },
    });
}
