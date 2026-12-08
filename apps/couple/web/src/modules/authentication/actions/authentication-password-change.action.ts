'use server';

import type { ChangePasswordForm } from '@cocooning/couple-client-business-logic/authentication';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { ok, type Result } from '@cocooning/shared-kernel/utils';
import { cookies } from 'next/headers';
import { serverEnv } from '@/env/server';
import { getServerTranslation } from '@/i18n/server';
import { PASSWORD_NAMESPACE } from '../data/authentication-i18n-namespaces';
import { authenticationModule } from '../services/authentication-module.factory';
import { renewPasswordChangeSession } from '../services/password-change-session.service';
import { isSecureCookie } from '../services/secure-cookie.service';

// R8: the new session token stays on the server, in the HttpOnly cookie that replaces the revoked one (decision 0034).
export async function authenticationPasswordChangeAction(
    input: ChangePasswordForm,
): Promise<Result<null, ApiError>> {
    const session = await renewPasswordChangeSession(input, {
        t: await getServerTranslation(PASSWORD_NAMESPACE),
        changePassword: authenticationModule().changePassword,
        secure: isSecureCookie(serverEnv.NODE_ENV),
    });
    if (!session.success) return session;
    const { name, value, options } = session.value;
    (await cookies()).set(name, value, options);
    return ok(null);
}
