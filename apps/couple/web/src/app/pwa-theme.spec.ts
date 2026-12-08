import { ThemePreferenceEnum } from '@/shared/application/theme/theme-preference';
import { PWA_THEME, themeColorOf } from './pwa-theme';

describe('Feature: the colour of the phone bar follows the chosen theme', () => {
    it('gives the light background for "Clair"', () => {
        expect(themeColorOf(ThemePreferenceEnum.LIGHT)).toBe(PWA_THEME.LIGHT);
    });

    it('gives the dark background for "Sombre"', () => {
        expect(themeColorOf(ThemePreferenceEnum.DARK)).toBe(PWA_THEME.DARK);
    });

    it('lets the phone setting choose for "Auto"', () => {
        expect(themeColorOf(ThemePreferenceEnum.SYSTEM)).toEqual([
            { media: '(prefers-color-scheme: light)', color: PWA_THEME.LIGHT },
            { media: '(prefers-color-scheme: dark)', color: PWA_THEME.DARK },
        ]);
    });
});
