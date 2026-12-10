'use client';

import type { NotificationCategory } from '@cocooning/couple-shared-kernel/enums';
import { useTranslation } from 'react-i18next';
import { NOTIFICATION_PREFERENCES_NAMESPACE } from '../../data/notification-preferences-i18n-namespace';
import type { NotificationPreferenceSwitch } from '../../view-models/notification-preferences.view-model';
import { NotificationPreferenceRow } from '../components/notification-preference-row';

type Props = {
    readonly switches: readonly NotificationPreferenceSwitch[];
    readonly onToggle: (
        category: NotificationCategory,
        enabled: boolean,
    ) => void;
};

// R18: « Me prévenir quand ton âme sœur… », the part of the card « Notifications » with one switch per category, for all
// of my phones (decision 0082).
export function NotificationPreferencesView({ switches, onToggle }: Props) {
    const { t } = useTranslation(NOTIFICATION_PREFERENCES_NAMESPACE);
    return (
        <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-0.5">
                <h3 className="text-[15px] font-semibold">{t('card.title')}</h3>
                <p className="text-sm text-muted-foreground">
                    {t('card.subtitle')}
                </p>
            </div>
            <div className="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-background">
                {switches.map((row) => (
                    <NotificationPreferenceRow
                        key={row.category}
                        id={`notification-preference-${row.category}`}
                        emoji={row.emoji}
                        name={t(`category.${row.category}.name`)}
                        enabled={row.enabled}
                        isPending={row.isPending}
                        onToggle={(enabled) => onToggle(row.category, enabled)}
                    />
                ))}
            </div>
            <p className="text-xs text-muted-foreground">{t('card.footer')}</p>
        </section>
    );
}
