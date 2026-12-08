import { type ThemePreference, ThemePreferenceEnum } from './theme-preference';
import { themePreferenceSchema } from './theme-preference.zod';

const SECONDS_PER_DAY = 24 * 60 * 60;
const DAYS_PER_YEAR = 365;

export const THEME_PREFERENCE_COOKIE_NAME = 'cocooning-theme';
export const THEME_PREFERENCE_COOKIE_MAX_AGE_SECONDS =
    DAYS_PER_YEAR * SECONDS_PER_DAY;

// A missing or unknown value is Auto: an old or edited cookie must not break the page.
export function themePreferenceOf(cookieValue: string | null): ThemePreference {
    const preference = themePreferenceSchema.safeParse(cookieValue);
    return preference.success ? preference.data : ThemePreferenceEnum.SYSTEM;
}
