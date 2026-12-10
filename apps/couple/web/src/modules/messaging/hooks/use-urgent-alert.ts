import { urgentAlertSecondsLeftOf } from '@cocooning/couple-client-business-logic/messaging';
import type { ApiRefusal } from '@cocooning/couple-client-business-logic/shared';
import { useCallback, useEffect, useState } from 'react';
import {
    URGENT_ALERT_COUNTDOWN_TICK_MS,
    URGENT_ALERT_WAIT_SECONDS,
} from '../data/urgent-alert-countdown';
import type { UrgentAlertCommandGateway } from '../gateways/ports/urgent-alert-command.gateway';
import { presentUrgentAlertButton } from '../presenters/urgent-alert-button.presenter';

type Options = {
    readonly gateway: UrgentAlertCommandGateway;
    readonly onSent: (deliveredCount: number) => void;
    readonly onFailed: (refusal: ApiRefusal) => void;
};

// R19, R20: one touch sends; the button then counts ten seconds down, or the seconds the API says are left.
export function useUrgentAlert({ gateway, onSent, onFailed }: Options) {
    const [isSending, setIsSending] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(0);

    useEffect(() => {
        if (secondsLeft === 0) return;
        const tick = setTimeout(
            () => setSecondsLeft((current) => Math.max(0, current - 1)),
            URGENT_ALERT_COUNTDOWN_TICK_MS,
        );
        return () => clearTimeout(tick);
    }, [secondsLeft]);

    const send = useCallback(async () => {
        if (isSending || secondsLeft > 0) return;
        setIsSending(true);
        const result = await gateway.send();
        setIsSending(false);
        if (result.success) {
            setSecondsLeft(URGENT_ALERT_WAIT_SECONDS);
            onSent(result.value.deliveredCount);
            return;
        }
        const wait = urgentAlertSecondsLeftOf(result.error);
        if (wait === null) {
            onFailed(result.error);
            return;
        }
        setSecondsLeft(wait);
    }, [gateway, isSending, onFailed, onSent, secondsLeft]);

    return { button: presentUrgentAlertButton(isSending, secondsLeft), send };
}
