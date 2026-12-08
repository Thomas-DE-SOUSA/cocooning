import 'server-only';
import {
    createSignInFormSchema,
    type SignInUseCase,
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

export type SignInSessionContext = {
    readonly t: Translator;
    readonly signIn: SignInUseCase;
    readonly secure: boolean;
};

// core-frontend.md rule 14: a server action is a public endpoint, its input is validated again here.
export async function openSignInSession(
    input: unknown,
    context: SignInSessionContext,
): Promise<Result<SessionCookie, ApiError>> {
    const form = createSignInFormSchema(context.t).safeParse(input);
    if (!form.success) {
        return fail(
            anAuthenticationError(
                ApiErrorCodeEnum.VALIDATION_ERROR,
                'Invalid sign-in form',
            ),
        );
    }
    const session = await context.signIn.execute(form.data);
    if (!session.success) return session;
    return toSessionCookie(session.value, context.secure);
}
