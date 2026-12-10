import { Card } from '@cocooning/design-system';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerTranslation } from '@/i18n/server';
import {
    CALENDAR_LABELS_NAMESPACE,
    CalendarLabelsContainer,
    loadCalendarLabels,
    presentCalendarLabelsCard,
} from '@/modules/agenda';
import {
    PasswordChangeContainer,
    SignOutContainer,
} from '@/modules/authentication';
import {
    loadNotificationPreferences,
    NOTIFICATION_PREFERENCES_NAMESPACE,
    NotificationPreferencesContainer,
    presentNotificationPreferencesCard,
    PUSH_NOTIFICATIONS_NAMESPACE,
    PushNotificationsContainer,
} from '@/modules/messaging';
import {
    loadMyCouple,
    PAIRING_NAMESPACE,
    presentCoupleOverviewPage,
} from '@/modules/pairing';
import { THEME_NAMESPACE, ThemeChoiceContainer } from '@/modules/theme';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { getThemePreference } from '@/shared/application/theme/get-theme-preference';
import { BackButton } from '@/shared/ui/back-button';

export async function generateMetadata(): Promise<Metadata> {
    const t = await getServerTranslation(PAIRING_NAMESPACE);
    return { title: t('overview.title') };
}

// Read for the signed-in partner on every request, never prerendered at build (decision 0036).
export const dynamic = 'force-dynamic';

// "Nous", opened from the heart at the top of each tab (decision 0065): our couple, the theme of this phone (decision 0072), the
// labels of our agenda (R12 of agenda), the notifications of this phone (R11 of messaging), what the other's common
// gestures notify me of on all my phones (R18 of messaging), then this phone, its password (R8 of authentication) and
// signing out (decision 0044).
export default async function CoupleOverviewPage() {
    const [couple, labels, themePreference, notificationPreferences] =
        await Promise.all([
            loadMyCouple(),
            loadCalendarLabels(),
            getThemePreference(),
            loadNotificationPreferences(),
        ]);
    const page = presentCoupleOverviewPage(couple, new Date());
    if (page.redirectTo !== null) redirect(page.redirectTo);
    const t = await getServerTranslation(PAIRING_NAMESPACE);
    const tLabels = await getServerTranslation(CALENDAR_LABELS_NAMESPACE);
    const tPush = await getServerTranslation(PUSH_NOTIFICATIONS_NAMESPACE);
    const tPreferences = await getServerTranslation(
        NOTIFICATION_PREFERENCES_NAMESPACE,
    );
    const tTheme = await getServerTranslation(THEME_NAMESPACE);
    const tSignOut = await getServerTranslation('authentication/sign-out');
    const tGeneric = await getServerTranslation('generic');
    return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-6 px-5 pt-10 pb-6">
            <header className="flex items-center gap-2">
                <BackButton
                    label={tGeneric('navigation.back')}
                    fallbackHref={WebRouterEnum.AGENDA}
                />
                <h1 className="text-3xl font-semibold">
                    {t('overview.title')}
                </h1>
            </header>
            <Card className="flex flex-col gap-2 p-5">
                <h2 className="text-xl font-semibold">
                    {t('overview.couple.title')}
                </h2>
                <p>
                    {page.viewModel.togetherTime === null
                        ? t('overview.couple.since', {
                              formedAt: page.viewModel.formedAt,
                          })
                        : t('overview.couple.togetherFor', {
                              ...page.viewModel.togetherTime,
                          })}
                </p>
            </Card>
            <Card className="flex flex-col gap-3 p-5">
                <h2 className="text-xl font-semibold">
                    {tTheme('card.title')}
                </h2>
                <ThemeChoiceContainer preference={themePreference} />
            </Card>
            <Card className="flex flex-col gap-3 p-5">
                <h2 className="text-xl font-semibold">
                    {tLabels('card.title')}
                </h2>
                <CalendarLabelsContainer
                    viewModel={presentCalendarLabelsCard(labels)}
                />
            </Card>
            <Card className="flex flex-col gap-3 p-5">
                <h2 className="text-xl font-semibold">{tPush('card.title')}</h2>
                <PushNotificationsContainer />
            </Card>
            <Card className="flex flex-col gap-3 p-5">
                <h2 className="text-xl font-semibold">
                    {tPreferences('card.title')}
                </h2>
                <NotificationPreferencesContainer
                    viewModel={presentNotificationPreferencesCard(
                        notificationPreferences,
                    )}
                />
            </Card>
            <Card className="mt-auto flex flex-col gap-3 p-5">
                <h2 className="text-xl font-semibold">
                    {tSignOut('device.title')}
                </h2>
                <p className="text-sm text-muted-foreground">
                    {tSignOut('device.hint')}
                </p>
                <PasswordChangeContainer />
                <SignOutContainer />
            </Card>
        </main>
    );
}
