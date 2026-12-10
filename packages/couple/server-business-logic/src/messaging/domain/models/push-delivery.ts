import { PushDeliveryOutcomeEnum } from '../enums/push-delivery-outcome.enum';
import type { NotificationPreference } from './notification-preference';
import type {
    PushDelivery,
    PushDeliveryReport,
    PushNotification,
} from './push-notification';
import type { PushSubscription } from './push-subscription.aggregate';

// R10, R14: every phone of the couple, but never those of the partner who acted; R21 of agenda: only those of one partner.
const isRecipient = (
    { coupleId, excludedPartnerId, recipientId }: PushNotification,
    subscription: PushSubscription,
): boolean =>
    subscription.coupleId === coupleId &&
    subscription.ownerId !== excludedPartnerId &&
    (recipientId === null || subscription.ownerId === recipientId);

// R18: the owner of the phone switched the category off; the photo prompt and a task reminder have none.
const isSwitchedOff = (
    { category }: PushNotification,
    subscription: PushSubscription,
    switchedOff: ReadonlyArray<NotificationPreference>,
): boolean =>
    category !== null &&
    switchedOff.some(
        (p) =>
            p.coupleId === subscription.coupleId &&
            p.partnerId === subscription.ownerId &&
            p.category === category,
    );

export function deliveriesOf(
    notifications: ReadonlyArray<PushNotification>,
    subscriptions: ReadonlyArray<PushSubscription>,
    switchedOff: ReadonlyArray<NotificationPreference>,
): ReadonlyArray<PushDelivery> {
    return notifications.flatMap((notification) =>
        subscriptions
            .filter((subscription) => isRecipient(notification, subscription))
            .filter(
                (subscription) =>
                    !isSwitchedOff(notification, subscription, switchedOff),
            )
            .map((subscription) => ({
                subscription,
                kind: notification.kind,
                title: notification.title,
                detail: notification.detail,
                path: notification.path,
            })),
    );
}

// R11: the subscriptions the push service no longer knows, each once.
export function goneSubscriptionsOf(
    reports: ReadonlyArray<PushDeliveryReport>,
): ReadonlyArray<PushSubscription> {
    const gone = reports
        .filter(({ outcome }) => outcome === PushDeliveryOutcomeEnum.GONE)
        .map(({ delivery }) => delivery.subscription);
    return [...new Map(gone.map((s) => [s.id.getValue(), s])).values()];
}

// R19: the deliveries the push service accepted, the phones an urgent alert reached.
export const deliveredCountOf = (
    reports: ReadonlyArray<PushDeliveryReport>,
): number =>
    reports.filter(
        ({ outcome }) => outcome === PushDeliveryOutcomeEnum.DELIVERED,
    ).length;
