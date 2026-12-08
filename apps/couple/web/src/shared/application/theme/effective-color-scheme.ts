import {
    type ColorScheme,
    ColorSchemeEnum,
    THEME_ATTRIBUTE,
} from './color-scheme';

const PREFERS_DARK = '(prefers-color-scheme: dark)';

// Decision 0072: the theme chosen on the phone (`data-theme` on <html>) wins, Auto follows the phone setting.
export function resolveColorScheme(
    themeAttribute: string | null,
    prefersDark: boolean,
): ColorScheme {
    if (themeAttribute === ColorSchemeEnum.LIGHT) return ColorSchemeEnum.LIGHT;
    if (themeAttribute === ColorSchemeEnum.DARK) return ColorSchemeEnum.DARK;
    return prefersDark ? ColorSchemeEnum.DARK : ColorSchemeEnum.LIGHT;
}

// The only reader of prefers-color-scheme in the browser: whatever draws in light or dark goes through it.
export function readColorScheme(): ColorScheme {
    return resolveColorScheme(
        document.documentElement.getAttribute(THEME_ATTRIBUTE),
        window.matchMedia(PREFERS_DARK).matches,
    );
}

export function watchColorScheme(
    onChange: (colorScheme: ColorScheme) => void,
): () => void {
    const phoneSetting = window.matchMedia(PREFERS_DARK);
    let current = readColorScheme();
    const follow = () => {
        const next = readColorScheme();
        if (next === current) return;
        current = next;
        onChange(next);
    };
    phoneSetting.addEventListener('change', follow);
    return () => phoneSetting.removeEventListener('change', follow);
}
