import type { DigestGesture } from './notification-digest';
import type { OutboxEvent } from './outbox-event';
import type { PushNotification } from './push-notification';
import type {
    NotificationRule,
    PlannedNotification,
} from './push-notification-rules';

// What the relay does with a batch of events: the notifications that ring now, each once, and the gestures it groups.
export type NotificationPlan = {
    readonly notifications: ReadonlyArray<PushNotification>;
    readonly gestures: ReadonlyArray<DigestGesture>;
};

export type NotificationPlanner = (
    events: ReadonlyArray<OutboxEvent>,
) => NotificationPlan;

const keyOf = (notification: PushNotification): string =>
    JSON.stringify([
        notification.coupleId,
        notification.kind,
        notification.category,
        notification.excludedPartnerId,
        notification.recipientId,
        notification.title,
        notification.detail,
        notification.path,
    ]);

const isRinging = (
    planned: PlannedNotification,
): planned is { readonly notification: PushNotification } =>
    'notification' in planned;

// The planner of a table of rules: an event without a rule, or whose rule says nothing, is only marked published.
export const notificationPlanWith =
    (rules: ReadonlyMap<string, NotificationRule>): NotificationPlanner =>
    (events) => {
        const planned = events
            .map((event) => rules.get(event.eventName)?.(event) ?? null)
            .filter((p) => p !== null);
        const notifications = planned
            .filter(isRinging)
            .map((p) => p.notification);
        return {
            // Five words sent in a row ring the other's phone once.
            notifications: [
                ...new Map(notifications.map((n) => [keyOf(n), n])).values(),
            ],
            gestures: planned.flatMap((p) =>
                'gesture' in p ? [p.gesture] : [],
            ),
        };
    };
