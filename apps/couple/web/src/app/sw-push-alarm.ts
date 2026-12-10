import {
    type PushNotificationKind,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';

// R19 (decision 0083): what makes the urgent alert ring on Android; iOS ignores the vibration.
export type PushNotificationAlarm = {
    readonly vibrate: ReadonlyArray<number>;
    readonly requireInteraction: true;
    readonly renotify: true;
};

// Milliseconds of vibration and of silence, in turn: three long pulses, then a longer one.
export const URGENT_ALERT_VIBRATION: ReadonlyArray<number> = [
    800, 200, 800, 200, 800, 200, 1500,
];

const URGENT_ALERT_ALARM: PushNotificationAlarm = {
    vibrate: URGENT_ALERT_VIBRATION,
    requireInteraction: true,
    renotify: true,
};

export const pushAlarmOf = (
    kind: PushNotificationKind,
): PushNotificationAlarm | null =>
    kind === PushNotificationKindEnum.URGENT_ALERT ? URGENT_ALERT_ALARM : null;

// Two urgent alerts never share a tag, so the second one rings too; the other kinds replace the earlier one.
export const pushTagOf = (
    kind: PushNotificationKind,
    parts: ReadonlyArray<string>,
    receivedAt: number,
): string => {
    const tag = parts.join(':');
    return pushAlarmOf(kind) === null ? tag : `${tag}:${receivedAt}`;
};
