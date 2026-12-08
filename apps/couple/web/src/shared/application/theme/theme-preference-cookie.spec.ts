import { ThemePreferenceEnum } from './theme-preference';
import { themePreferenceOf } from './theme-preference-cookie';

describe('Feature: the theme chosen on this phone, read from its cookie', () => {
    it.each(Object.values(ThemePreferenceEnum))(
        'reads the choice %s',
        (preference) => {
            expect(themePreferenceOf(preference)).toBe(preference);
        },
    );

    it('falls back on Auto without a cookie', () => {
        expect(themePreferenceOf(null)).toBe(ThemePreferenceEnum.SYSTEM);
    });

    it.each(['', 'dark', 'BLUE'])(
        'falls back on Auto for the unknown value "%s"',
        (cookieValue) => {
            expect(themePreferenceOf(cookieValue)).toBe(
                ThemePreferenceEnum.SYSTEM,
            );
        },
    );
});
