import { always } from './push-notification-conditions';
import type { NoticeOf } from './push-notification-notices';
import type { OutboxEvent } from './outbox-event';
import type { PushNotification } from './push-notification';

export type NotificationRule = (event: OutboxEvent) => PushNotification | null;

// R14: to the other partner than the one who acted, never to the author, when the data says so.
export const toPartner =
    (
        noticeOf: NoticeOf,
        notifies: (data: unknown) => boolean = always,
    ): NotificationRule =>
    (event) =>
        notifies(event.data)
            ? {
                  ...noticeOf(event),
                  coupleId: event.coupleId,
                  excludedPartnerId: event.userId,
                  recipientId: null,
              }
            : null;

// R10: the photo prompt rings both partners.
export const toBoth =
    (noticeOf: NoticeOf): NotificationRule =>
    (event) => ({
        ...noticeOf(event),
        coupleId: event.coupleId,
        excludedPartnerId: null,
        recipientId: null,
    });
