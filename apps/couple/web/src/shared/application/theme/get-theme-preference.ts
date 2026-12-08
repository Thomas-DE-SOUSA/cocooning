import 'server-only';
import { cookies } from 'next/headers';
import type { ThemePreference } from './theme-preference';
import {
    THEME_PREFERENCE_COOKIE_NAME,
    themePreferenceOf,
} from './theme-preference-cookie';

export async function getThemePreference(): Promise<ThemePreference> {
    const cookie = (await cookies()).get(THEME_PREFERENCE_COOKIE_NAME);
    return themePreferenceOf(cookie?.value ?? null);
}
