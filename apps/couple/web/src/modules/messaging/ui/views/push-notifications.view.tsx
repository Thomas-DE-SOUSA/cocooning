'use client';

import { Skeleton, Switch } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { PUSH_NOTIFICATIONS_NAMESPACE } from '../../data/push-notifications-i18n-namespace';
import {
    type PushNotificationsStatus,
    PushNotificationsStatusEnum,
} from '../../view-models/push-notifications.view-model';

type Props = {
    readonly status: PushNotificationsStatus;
    readonly isPending: boolean;
    readonly onTurnOn: () => void;
    readonly onTurnOff: () => void;
};

const SWITCH_ID = 'push-notifications-phone';
const STATUS_ID = `${SWITCH_ID}-status`;

const isSwitchable = (status: PushNotificationsStatus): boolean =>
    status === PushNotificationsStatusEnum.OFF ||
    status === PushNotificationsStatusEnum.ON;

function PhoneStatus({ status }: { readonly status: PushNotificationsStatus }) {
    const { t } = useTranslation(PUSH_NOTIFICATIONS_NAMESPACE);
    if (status === PushNotificationsStatusEnum.CHECKING) {
        return (
            <span
                role="status"
                aria-label={t('card.checking')}
            >
                <Skeleton className="h-4 w-4/5" />
            </span>
        );
    }
    return (
        <span
            id={STATUS_ID}
            className="text-xs text-muted-foreground"
        >
            {t(`card.${status}`)}
        </span>
    );
}

// R11: « Sur ce téléphone », a row like the categories: what this phone allows, and its switch when it can change.
export function PushNotificationsView({
    status,
    isPending,
    onTurnOn,
    onTurnOff,
}: Props) {
    const { t } = useTranslation(PUSH_NOTIFICATIONS_NAMESPACE);
    return (
        <div className="overflow-hidden rounded-[14px] border border-border bg-background">
            <label
                htmlFor={SWITCH_ID}
                className="flex min-h-[48px] cursor-pointer items-center gap-3 px-4 py-2.5"
            >
                <span
                    aria-hidden="true"
                    className="w-[26px] shrink-0 text-center text-xl"
                >
                    📱
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[15px] font-semibold">
                        {t('card.phone')}
                    </span>
                    <PhoneStatus status={status} />
                </span>
                {isSwitchable(status) && (
                    <Switch
                        id={SWITCH_ID}
                        aria-label={t('card.phone')}
                        aria-describedby={STATUS_ID}
                        aria-busy={isPending}
                        checked={status === PushNotificationsStatusEnum.ON}
                        disabled={isPending}
                        onCheckedChange={(on) =>
                            on ? onTurnOn() : onTurnOff()
                        }
                    />
                )}
            </label>
        </div>
    );
}
