import { ApiErrorCodeEnum } from '@cocooning/couple-client-business-logic/shared';
import { ok } from '@cocooning/shared-kernel/utils';
import { ThemePreferenceEnum } from '@/shared/application/theme/theme-preference';
import {
    THEME_PREFERENCE_COOKIE_MAX_AGE_SECONDS,
    THEME_PREFERENCE_COOKIE_NAME,
} from '@/shared/application/theme/theme-preference-cookie';
import {
    chooseThemePreference,
    type ThemeCookieJar,
    type ThemeCookieOptions,
} from './theme-preference-choice.service';

type WrittenCookie = {
    readonly name: string;
    readonly value: string;
    readonly options: ThemeCookieOptions;
};

function cookieJar() {
    const written: WrittenCookie[] = [];
    const jar: ThemeCookieJar = {
        set: (name, value, options) => written.push({ name, value, options }),
    };
    return { written, open: () => Promise.resolve(jar) };
}

describe('Feature: the theme chosen on this phone is kept in its cookie', () => {
    it.each(Object.values(ThemePreferenceEnum))(
        'keeps %s for a year on every page',
        async (preference) => {
            const jar = cookieJar();

            expect(await chooseThemePreference(preference, jar.open)).toEqual(
                ok(null),
            );
            expect(jar.written).toEqual([
                {
                    name: THEME_PREFERENCE_COOKIE_NAME,
                    value: preference,
                    options: {
                        maxAge: THEME_PREFERENCE_COOKIE_MAX_AGE_SECONDS,
                        path: '/',
                        sameSite: 'lax',
                        httpOnly: true,
                    },
                },
            ]);
        },
    );

    it.each(['dark', '', null, 42, { preference: 'DARK' }])(
        'refuses the unknown input %p and writes nothing',
        async (input) => {
            const jar = cookieJar();

            expect(await chooseThemePreference(input, jar.open)).toEqual({
                success: false,
                error: expect.objectContaining({
                    code: ApiErrorCodeEnum.VALIDATION_ERROR,
                }),
            });
            expect(jar.written).toEqual([]);
        },
    );
});
