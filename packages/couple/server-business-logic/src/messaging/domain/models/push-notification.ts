import type {
    NotificationCategory,
    PushNotificationKind,
} from '@cocooning/couple-shared-kernel/enums';
import type { PushDeliveryOutcome } from '../enums/push-delivery-outcome.enum';
import type { PushSubscription } from './push-subscription.aggregate';

// R16: a grouped notification counts the gestures and names the first things, « et N autres » after them.
export type DigestDetail = {
    readonly count: number;
    readonly names: ReadonlyArray<string>;
};

// R15: the calendar day (YYYY-MM-DD) of an agenda event, « du samedi 12 ».
export type DayDetail = { readonly day: string };

export type NotificationDetail = DigestDetail | DayDetail;

// What the phone shows and opens (R15, R17): the kind, the name of the thing, its detail and the PWA route to open.
export type PushPayload = {
    readonly kind: PushNotificationKind;
    readonly title: string | null;
    readonly detail: NotificationDetail | null;
    readonly path: string;
};

// A notification of a couple: to both partners, to the one who did not act (excludedPartnerId, R14), or to one partner
// (recipientId). Its category is switched off per partner (R18); the photo prompt and a task reminder have none.
export type PushNotification = PushPayload & {
    readonly coupleId: string;
    readonly category: NotificationCategory | null;
    readonly excludedPartnerId: string | null;
    readonly recipientId: string | null;
};

// One notification to one phone; title and detail are the couple's content, never logged (core.md rule 33).
export type PushDelivery = PushPayload & {
    readonly subscription: PushSubscription;
};

export type PushDeliveryReport = {
    readonly delivery: PushDelivery;
    readonly outcome: PushDeliveryOutcome;
};
