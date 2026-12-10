'use client';

import { toast } from '@cocooning/design-system';
import type { ApiRefusal } from '@cocooning/couple-client-business-logic/shared';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { describeApiResultError } from '@/shared/application/api-result/describe-api-result-error';
import { PUSH_NOTIFICATIONS_NAMESPACE } from '../../data/push-notifications-i18n-namespace';
import { urgentAlertCommandGateway } from '../../gateways';
import { useUrgentAlert } from '../../hooks/use-urgent-alert';
import { urgentAlertDeliveryKeyOf } from '../../presenters/urgent-alert-button.presenter';
import { UrgentAlertView } from '../views/urgent-alert.view';

// R19, R20: the button Urgence at the bottom of the card « Notifications ».
export function UrgentAlertContainer() {
    const { t } = useTranslation(PUSH_NOTIFICATIONS_NAMESPACE);
    const onSent = useCallback(
        (deliveredCount: number) =>
            toast.success(t('urgentAlert.sent.title'), {
                description: t(urgentAlertDeliveryKeyOf(deliveredCount), {
                    count: deliveredCount,
                }),
            }),
        [t],
    );
    const onFailed = useCallback(
        (refusal: ApiRefusal) =>
            toast.error(t('urgentAlert.failed'), {
                description: describeApiResultError(refusal, t),
            }),
        [t],
    );
    const { button, send } = useUrgentAlert({
        gateway: urgentAlertCommandGateway,
        onSent,
        onFailed,
    });
    return (
        <UrgentAlertView
            button={button}
            onSend={() => void send()}
        />
    );
}
