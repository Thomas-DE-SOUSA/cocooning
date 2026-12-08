import type { Viewport } from 'next';
import {
    type ThemePreference,
    ThemePreferenceEnum,
} from '@/shared/application/theme/theme-preference';

// Hex copies of the background tokens of the design system, for the manifest and the theme-color meta.
export const PWA_THEME = {
    LIGHT: '#fbf6ee',
    DARK: '#1c1714',
} as const;

const PHONE_SETTING_THEME_COLOR: Viewport['themeColor'] = [
    { media: '(prefers-color-scheme: light)', color: PWA_THEME.LIGHT },
    { media: '(prefers-color-scheme: dark)', color: PWA_THEME.DARK },
];

// Decision 0072: the bar of the phone follows the theme chosen on it, Auto keeps following the phone setting.
export function themeColorOf(
    preference: ThemePreference,
): Viewport['themeColor'] {
    if (preference === ThemePreferenceEnum.LIGHT) return PWA_THEME.LIGHT;
    if (preference === ThemePreferenceEnum.DARK) return PWA_THEME.DARK;
    return PHONE_SETTING_THEME_COLOR;
}
