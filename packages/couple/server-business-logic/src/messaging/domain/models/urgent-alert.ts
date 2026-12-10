import { MessagingExceptionCodeEnum } from '@cocooning/couple-contract/messaging';
import { PushNotificationKindEnum } from '@cocooning/couple-shared-kernel/enums';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { MessagingException } from '../exceptions/messaging.exception';
import type { PushNotification } from './push-notification';

// R20: ten seconds between two urgent alerts of one partner, whichever of their phones sends them.
export const URGENT_ALERT_MIN_INTERVAL_MS = 10 * 1000;

const MILLISECONDS_PER_SECOND = 1000;

// R20: the whole seconds the partner still waits, 0 when the alert may leave.
export const urgentAlertSecondsLeft = (
    lastAlertAt: Date | null,
    now: Date,
): number => {
    if (lastAlertAt === null) return 0;
    const waitMs =
        lastAlertAt.getTime() + URGENT_ALERT_MIN_INTERVAL_MS - now.getTime();
    return Math.max(0, Math.ceil(waitMs / MILLISECONDS_PER_SECOND));
};

// R20: refuses an urgent alert sent too soon after the partner's last one, with the seconds left for the countdown.
export const ensureUrgentAlertAdmitted = (
    lastAlertAt: Date | null,
    now: Date,
): void => {
    const secondsLeft = urgentAlertSecondsLeft(lastAlertAt, now);
    if (secondsLeft === 0) return;
    throw new MessagingException({
        code: MessagingExceptionCodeEnum.URGENT_ALERT_TOO_SOON,
        message: 'Urgent alert sent too soon',
        context: { secondsLeft },
    });
};

// R19, R20 (decision 0083): every phone of the other partner, without a category, so no setting switches it off.
export const urgentAlertOf = ({
    coupleId,
    userId,
}: ExecutionContext): PushNotification => ({
    coupleId,
    kind: PushNotificationKindEnum.URGENT_ALERT,
    category: null,
    title: null,
    detail: null,
    path: WebRouterEnum.MESSAGES,
    excludedPartnerId: userId,
    recipientId: null,
});
