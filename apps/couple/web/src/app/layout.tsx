import '@cocooning/design-system/styles.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { I18N_CONFIG } from '@/i18n/config';
import { getServerTranslation } from '@/i18n/server';
import { FONT_VARIABLES } from './fonts';
import { Provider } from './provider';
import { forcedColorSchemeOf } from '@/shared/application/theme/color-scheme';
import { getThemePreference } from '@/shared/application/theme/get-theme-preference';
import { themeColorOf } from './pwa-theme';

export async function generateMetadata(): Promise<Metadata> {
    const t = await getServerTranslation('generic');
    return {
        title: { default: t('app.name'), template: `%s · ${t('app.name')}` },
        description: t('app.description'),
        applicationName: t('app.name'),
        appleWebApp: {
            capable: true,
            title: t('app.name'),
            statusBarStyle: 'default',
        },
    };
}

export async function generateViewport(): Promise<Viewport> {
    return { themeColor: themeColorOf(await getThemePreference()) };
}

// Decision 0072: the theme chosen on this phone is set before the first paint, no flash of the other theme.
export default async function RootLayout({
    children,
}: {
    readonly children: ReactNode;
}) {
    const colorScheme = forcedColorSchemeOf(await getThemePreference());
    return (
        <html
            lang={I18N_CONFIG.defaultLocale}
            className={FONT_VARIABLES}
            data-theme={colorScheme}
        >
            <body>
                <Provider>{children}</Provider>
            </body>
        </html>
    );
}
