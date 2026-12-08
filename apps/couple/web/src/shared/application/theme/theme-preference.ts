// Decision 0072: chosen on each phone, Auto by default.
export const ThemePreferenceEnum = {
    SYSTEM: 'SYSTEM',
    LIGHT: 'LIGHT',
    DARK: 'DARK',
} as const;

export type ThemePreference =
    (typeof ThemePreferenceEnum)[keyof typeof ThemePreferenceEnum];
