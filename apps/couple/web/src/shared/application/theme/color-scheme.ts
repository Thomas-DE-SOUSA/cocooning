import { type ThemePreference, ThemePreferenceEnum } from './theme-preference';

// The values of `data-theme` on <html>, read by the tokens of the design system.
export const ColorSchemeEnum = {
    LIGHT: 'light',
    DARK: 'dark',
} as const;

export type ColorScheme =
    (typeof ColorSchemeEnum)[keyof typeof ColorSchemeEnum];

export const THEME_ATTRIBUTE = 'data-theme';

const FORCED_COLOR_SCHEME: Readonly<
    Record<ThemePreference, ColorScheme | null>
> = {
    [ThemePreferenceEnum.SYSTEM]: null,
    [ThemePreferenceEnum.LIGHT]: ColorSchemeEnum.LIGHT,
    [ThemePreferenceEnum.DARK]: ColorSchemeEnum.DARK,
};

// null for Auto: the page follows prefers-color-scheme.
export function forcedColorSchemeOf(
    preference: ThemePreference,
): ColorScheme | null {
    return FORCED_COLOR_SCHEME[preference];
}
