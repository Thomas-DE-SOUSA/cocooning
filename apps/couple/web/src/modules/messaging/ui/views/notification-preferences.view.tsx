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

// R18: « Me prévenir quand ton âme sœur… », one switch per category, for all of my phones.
export function NotificationPreferencesView({ switches, onToggle }: Props) {
    const { t } = useTranslation(NOTIFICATION_PREFERENCES_NAMESPACE);
    return (
        <>
            <p className="text-sm text-muted-foreground">
                {t('card.subtitle')}
            </p>
            <div className="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-background">
                {switches.map((row) => (
                    <NotificationPreferenceRow
                        key={row.category}
                        id={`notification-preference-${row.category}`}
                        emoji={row.emoji}
                        name={t(`category.${row.category}.name`)}
                        hint={t(`category.${row.category}.hint`)}
                        enabled={row.enabled}
                        isPending={row.isPending}
                        onToggle={(enabled) => onToggle(row.category, enabled)}
                    />
                ))}
            </div>
            <p className="text-xs text-muted-foreground">{t('card.footer')}</p>
        </>
    );
}
