import type { NotificationCategory } from '@cocooning/couple-shared-kernel/enums';
import { pushNotificationsOf } from '../../domain/models/push-notification-plan';
import { AS_A, COUPLE_ID, PARTNER_A } from './messaging-test.data';
import { outboxEventOf } from './messaging-test.push-data';

// What the production table makes of one event of partner A: the notifications that ring, the gestures it groups.
export const planOfOne = (eventName: string, data: unknown) =>
    pushNotificationsOf([outboxEventOf(1, eventName, AS_A, data)]);

export const notificationsOfOne = (eventName: string, data: unknown) =>
    planOfOne(eventName, data).notifications;

// R14: one notification for the other partner than A, with what it says and opens.
export const toPartnerOfA = (
    kind: string,
    category: NotificationCategory,
    title: string | null,
    path: string,
    detail: unknown = null,
) => [
    {
        coupleId: COUPLE_ID,
        kind,
        category,
        excludedPartnerId: PARTNER_A,
        recipientId: null,
        title,
        detail,
        path,
    },
];
