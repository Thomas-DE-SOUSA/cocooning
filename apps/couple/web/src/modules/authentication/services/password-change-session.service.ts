import 'server-only';
import {
    type ChangePasswordUseCase,
    createChangePasswordFormSchema,
} from '@cocooning/couple-client-business-logic/authentication';
import {
    type ApiError,
    ApiErrorCodeEnum,
    type Translator,
} from '@cocooning/couple-client-business-logic/shared';
import { fail, type Result } from '@cocooning/shared-kernel/utils';
import {
    anAuthenticationError,
    type SessionCookie,
    toSessionCookie,
} from './session-cookie.service';

export type PasswordChangeSessionContext = {
    readonly t: Translator;
    readonly changePassword: ChangePasswordUseCase;
    readonly secure: boolean;
};

// R8: the API revoked every session of the account and opened a new one for this phone, set in place of the old cookie.
// core-frontend.md rule 14: the form is validated again here, a server action being a public endpoint.
export async function renewPasswordChangeSession(
    input: unknown,
    context: PasswordChangeSessionContext,
): Promise<Result<SessionCookie, ApiError>> {
    const form = createChangePasswordFormSchema(context.t).safeParse(input);
    if (!form.success) {
        return fail(
            anAuthenticationError(
                ApiErrorCodeEnum.VALIDATION_ERROR,
                'Invalid password change form',
            ),
        );
    }
    const session = await context.changePassword.execute(form.data);
    if (!session.success) return session;
    return toSessionCookie(session.value, context.secure);
}
