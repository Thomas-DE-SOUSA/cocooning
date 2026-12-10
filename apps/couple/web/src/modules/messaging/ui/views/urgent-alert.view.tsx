'use client';

import { Button, cn, Spinner } from '@cocooning/design-system';
import { useTranslation } from 'react-i18next';
import { PUSH_NOTIFICATIONS_NAMESPACE } from '../../data/push-notifications-i18n-namespace';
import {
    type UrgentAlertButton,
    UrgentAlertButtonStepEnum,
} from '../../view-models/urgent-alert.view-model';

type Props = {
    readonly button: UrgentAlertButton;
    readonly onSend: () => void;
};

function UrgentAlertLabel({ button }: { readonly button: UrgentAlertButton }) {
    const { t } = useTranslation(PUSH_NOTIFICATIONS_NAMESPACE);
    if (button.step === UrgentAlertButtonStepEnum.SENDING)
        return <Spinner aria-label={t('urgentAlert.sending')} />;
    if (button.step === UrgentAlertButtonStepEnum.WAITING)
        return t('urgentAlert.waiting', { count: button.secondsLeft });
    return t('urgentAlert.send');
}

// R19, R20: one touch, no confirmation; then muted while the ten seconds are counted down.
export function UrgentAlertView({ button, onSend }: Props) {
    const { t } = useTranslation(PUSH_NOTIFICATIONS_NAMESPACE);
    const isWaiting = button.step === UrgentAlertButtonStepEnum.WAITING;
    return (
        <div className="flex flex-col gap-2">
            <Button
                variant="destructive"
                className={cn(
                    'h-[52px] w-full rounded-[14px] text-base',
                    isWaiting &&
                        'bg-muted text-muted-foreground disabled:opacity-100',
                )}
                disabled={button.step !== UrgentAlertButtonStepEnum.READY}
                aria-busy={button.step === UrgentAlertButtonStepEnum.SENDING}
                onClick={onSend}
            >
                <UrgentAlertLabel button={button} />
            </Button>
            <p className="text-xs text-muted-foreground">
                {t('urgentAlert.hint')}
            </p>
        </div>
    );
}
