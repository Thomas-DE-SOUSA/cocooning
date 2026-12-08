import type { PushNotificationKind } from '@cocooning/couple-shared-kernel/enums';
import type { PushDeliveryOutcome } from '../enums/push-delivery-outcome.enum';
import type { PushSubscription } from './push-subscription.aggregate';

// A notification of a couple: to both partners, to the one who did not act (excludedPartnerId), or to one partner (recipientId).
// Only a task reminder carries a title (R21 of agenda, decision 0075).
export type PushNotification = {
    readonly coupleId: string;
    readonly kind: PushNotificationKind;
    readonly excludedPartnerId: string | null;
    readonly recipientId: string | null;
    readonly title: string | null;
};

// One notification to one phone; the payload is the kind, and the title of a task reminder (R10, core.md rule 33).
export type PushDelivery = {
    readonly subscription: PushSubscription;
    readonly kind: PushNotificationKind;
    readonly title: string | null;
};

export type PushDeliveryReport = {
    readonly delivery: PushDelivery;
    readonly outcome: PushDeliveryOutcome;
};
