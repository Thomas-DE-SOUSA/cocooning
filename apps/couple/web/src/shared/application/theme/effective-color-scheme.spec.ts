import { ColorSchemeEnum, THEME_ATTRIBUTE } from './color-scheme';
import {
    readColorScheme,
    resolveColorScheme,
    watchColorScheme,
} from './effective-color-scheme';

type PhoneSetting = {
    prefersDark: boolean;
    readonly listeners: Set<() => void>;
};

function givenPhoneSetting(prefersDark: boolean): PhoneSetting {
    const setting: PhoneSetting = { prefersDark, listeners: new Set() };
    window.matchMedia = (media: string) =>
        ({
            media,
            get matches() {
                return setting.prefersDark;
            },
            addEventListener: (_: string, listener: () => void) =>
                setting.listeners.add(listener),
            removeEventListener: (_: string, listener: () => void) =>
                setting.listeners.delete(listener),
        }) as unknown as MediaQueryList;
    return setting;
}

describe('Feature: the theme the page is drawn in', () => {
    afterEach(() => document.documentElement.removeAttribute(THEME_ATTRIBUTE));

    describe('Scenario: from the theme attribute and the phone setting', () => {
        it.each([
            ['light', true, ColorSchemeEnum.LIGHT],
            ['dark', false, ColorSchemeEnum.DARK],
            [null, true, ColorSchemeEnum.DARK],
            [null, false, ColorSchemeEnum.LIGHT],
            ['unknown', true, ColorSchemeEnum.DARK],
        ] as const)(
            'gives %s with a dark phone %s: %s',
            (attribute, prefersDark, expected) => {
                expect(resolveColorScheme(attribute, prefersDark)).toBe(
                    expected,
                );
            },
        );
    });

    describe('Scenario: in the browser', () => {
        it('lets the chosen theme win over the phone setting', () => {
            givenPhoneSetting(true);
            document.documentElement.setAttribute(THEME_ATTRIBUTE, 'light');

            expect(readColorScheme()).toBe(ColorSchemeEnum.LIGHT);
        });

        it('follows a change of the phone setting until it stops watching', () => {
            const setting = givenPhoneSetting(false);
            const seen: string[] = [];
            const stop = watchColorScheme((scheme) => seen.push(scheme));

            setting.prefersDark = true;
            setting.listeners.forEach((listener) => listener());
            stop();

            expect(seen).toEqual([ColorSchemeEnum.DARK]);
            expect(setting.listeners.size).toBe(0);
        });

        it('stays on the chosen theme when the phone setting changes', () => {
            const setting = givenPhoneSetting(false);
            document.documentElement.setAttribute(THEME_ATTRIBUTE, 'light');
            const seen: string[] = [];
            const stop = watchColorScheme((scheme) => seen.push(scheme));

            setting.prefersDark = true;
            setting.listeners.forEach((listener) => listener());
            stop();

            expect(seen).toEqual([]);
        });
    });
});
