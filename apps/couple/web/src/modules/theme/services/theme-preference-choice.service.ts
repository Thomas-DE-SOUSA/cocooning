import 'server-only';
import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import {
    THEME_PREFERENCE_COOKIE_MAX_AGE_SECONDS,
    THEME_PREFERENCE_COOKIE_NAME,
} from '@/shared/application/theme/theme-preference-cookie';
import { themePreferenceSchema } from '@/shared/application/theme/theme-preference.zod';

export type ThemeCookieOptions = {
    readonly maxAge: number;
    readonly path: string;
    readonly sameSite: 'lax';
    readonly httpOnly: boolean;
};

export type ThemeCookieJar = {
    set(name: string, value: string, options: ThemeCookieOptions): void;
};

const ROOT_PATH = '/';

const INVALID_THEME: ApiError = {
    code: ApiErrorCodeEnum.VALIDATION_ERROR,
    message: 'Invalid theme preference',
    backendCode: null,
};

// Decision 0072: kept on this phone only, the API never knows it. core-frontend.md rule 14: the input is validated here.
export async function chooseThemePreference(
    input: unknown,
    cookieJar: () => Promise<ThemeCookieJar>,
): Promise<Result<null, ApiError>> {
    const preference = themePreferenceSchema.safeParse(input);
    if (!preference.success) return fail(INVALID_THEME);
    (await cookieJar()).set(THEME_PREFERENCE_COOKIE_NAME, preference.data, {
        maxAge: THEME_PREFERENCE_COOKIE_MAX_AGE_SECONDS,
        path: ROOT_PATH,
        sameSite: 'lax',
        httpOnly: true,
    });
    return ok(null);
}
