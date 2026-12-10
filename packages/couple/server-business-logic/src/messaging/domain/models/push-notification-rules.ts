import type { DigestGesture } from './notification-digest';
import { always } from './push-notification-conditions';
import type { NoticeOf } from './push-notification-notices';
import type { OutboxEvent } from './outbox-event';
import type { PushNotification } from './push-notification';

// What a rule makes of one event: a notification that rings at once, or a gesture grouped in a digest (R16).
export type PlannedNotification =
    | { readonly notification: PushNotification }
    | { readonly gesture: DigestGesture };

export type NotificationRule = (
    event: OutboxEvent,
) => PlannedNotification | null;

// What a digested gesture says, read in the data of its event: its key, +1 or -1, the name of the thing.
export type GestureOf = (
    event: OutboxEvent,
) => Omit<DigestGesture, 'coupleId' | 'actorId'> | null;

// R14: to the other partner than the one who acted, never to the author, when the data says so.
export const toPartner =
    (
        noticeOf: NoticeOf,
        notifies: (data: unknown) => boolean = always,
    ): NotificationRule =>
    (event) =>
        notifies(event.data)
            ? {
                  notification: {
                      ...noticeOf(event),
                      coupleId: event.coupleId,
                      excludedPartnerId: event.userId,
                      recipientId: null,
                  },
              }
            : null;

// R10: the photo prompt rings both partners.
export const toBoth =
    (noticeOf: NoticeOf): NotificationRule =>
    (event) => ({
        notification: {
            ...noticeOf(event),
            coupleId: event.coupleId,
            excludedPartnerId: null,
            recipientId: null,
        },
    });

// R14, R16: grouped for the other partner than the author, under the key the gesture gives.
export const digestedToPartner =
    (gestureOf: GestureOf): NotificationRule =>
    (event) => {
        const gesture = gestureOf(event);
        if (gesture === null) return null;
        return {
            gesture: {
                ...gesture,
                coupleId: event.coupleId,
                actorId: event.userId,
            },
        };
    };

// One event, two rules: the data decides which applies (a wish withdrawn that the partner had claimed, or not).
export const whether =
    (
        condition: (data: unknown) => boolean,
        then: NotificationRule,
        otherwise: NotificationRule,
    ): NotificationRule =>
    (event) =>
        condition(event.data) ? then(event) : otherwise(event);

// A notification computed outside the table of notices, such as the reminder of a task.
export const ringing =
    (
        notificationOf: (event: OutboxEvent) => PushNotification | null,
    ): NotificationRule =>
    (event) => {
        const notification = notificationOf(event);
        return notification === null ? null : { notification };
    };
