import { ColorSchemeEnum, forcedColorSchemeOf } from './color-scheme';
import { ThemePreferenceEnum } from './theme-preference';

describe('Feature: the theme set on the page for a choice', () => {
    it('forces light for "Clair"', () => {
        expect(forcedColorSchemeOf(ThemePreferenceEnum.LIGHT)).toBe(
            ColorSchemeEnum.LIGHT,
        );
    });

    it('forces dark for "Sombre"', () => {
        expect(forcedColorSchemeOf(ThemePreferenceEnum.DARK)).toBe(
            ColorSchemeEnum.DARK,
        );
    });

    it('forces nothing for "Auto"', () => {
        expect(forcedColorSchemeOf(ThemePreferenceEnum.SYSTEM)).toBeNull();
    });
});
