'use client';

import { toast } from '@cocooning/design-system';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import { UnavailableNotice } from '@/shared/ui/unavailable-notice';
import { NOTIFICATION_PREFERENCES_NAMESPACE } from '../../data/notification-preferences-i18n-namespace';
import { notificationPreferenceCommandGateway } from '../../gateways';
import { useNotificationPreferences } from '../../hooks/use-notification-preferences';
import {
    type NotificationPreferenceRow,
    type NotificationPreferencesCardViewModel,
    NotificationPreferencesCardStepEnum,
} from '../../view-models/notification-preferences.view-model';
import { NotificationPreferencesView } from '../views/notification-preferences.view';

const NO_ROWS: readonly NotificationPreferenceRow[] = [];

// R18: the card « Me prévenir quand ton âme sœur… » of the "Nous" page.
export function NotificationPreferencesContainer({
    viewModel,
}: {
    readonly viewModel: NotificationPreferencesCardViewModel;
}) {
    const { t } = useTranslation(NOTIFICATION_PREFERENCES_NAMESPACE);
    const router = useRouter();
    const onFailed = useCallback(
        (error: ApiError) =>
            toast.error(t('toast.failed'), {
                description: describeApiResultError(error, t),
            }),
        [t],
    );
    const { switches, toggle } = useNotificationPreferences({
        rows:
            viewModel.step === NotificationPreferencesCardStepEnum.LIST
                ? viewModel.rows
                : NO_ROWS,
        gateway: notificationPreferenceCommandGateway,
        onFailed,
    });
    if (viewModel.step === NotificationPreferencesCardStepEnum.UNAVAILABLE) {
        return (
            <UnavailableNotice
                title={t('unavailable.title')}
                description={describeApiResultError(viewModel.error, t)}
                retryLabel={t('unavailable.refresh')}
                onRetry={() => router.refresh()}
            />
        );
    }
    return (
        <NotificationPreferencesView
            switches={switches}
            onToggle={(category, enabled) => void toggle(category, enabled)}
        />
    );
}
