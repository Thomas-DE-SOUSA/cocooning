import {
    CalendarEventVisibilityEnum,
    NoteVisibilityEnum,
    type PushNotificationKind,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import {
    CalendarEventCreatedEvent,
    CalendarEventSharedEvent,
    CalendarTaskReminderDueEvent,
} from '../../../agenda/domain/events';
import {
    NoteCreatedEvent,
    NoteSharedEvent,
} from '../../../notes/domain/events';
import {
    WishRestoredEvent,
    WishSetAsideEvent,
    WishWithdrawnEvent,
} from '../../../wishlist/domain/events';
import { FlashMessageSentEvent } from '../events/flash-message-sent.event';
import { InstantPhotoSentEvent } from '../events/instant-photo-sent.event';
import { PhotoPromptIssuedEvent } from '../events/photo-prompt-issued.event';
import type { OutboxEvent } from './outbox-event';
import {
    always,
    claimedByPartner,
    createdWith,
} from './push-notification-conditions';
import type { PushNotification } from './push-notification';
import { calendarTaskReminderOf } from './push-notification-reminder';

type NotificationRule = (event: OutboxEvent) => PushNotification | null;

const ofCouple = (
    event: OutboxEvent,
    kind: PushNotificationKind,
    excludedPartnerId: string | null,
): PushNotification => ({
    coupleId: event.coupleId,
    kind,
    excludedPartnerId,
    recipientId: null,
    title: null,
});

// To the other partner than the one who acted, when the data says so.
const toPartner =
    (
        kind: PushNotificationKind,
        notifies: (data: unknown) => boolean = always,
    ): NotificationRule =>
    (event) =>
        notifies(event.data) ? ofCouple(event, kind, event.userId) : null;

const toBoth =
    (kind: PushNotificationKind): NotificationRule =>
    (event) =>
        ofCouple(event, kind, null);

// The explicit table of EVENT_NAME to notification (decision 0004): R10 of messaging, R10 and R21 of agenda, R9 of notes, R10 to R12 of wishlist.
const RULES: ReadonlyMap<string, NotificationRule> = new Map([
    [
        FlashMessageSentEvent.EVENT_NAME,
        toPartner(PushNotificationKindEnum.MESSAGE_RECEIVED),
    ],
    [
        InstantPhotoSentEvent.EVENT_NAME,
        toPartner(PushNotificationKindEnum.MESSAGE_RECEIVED),
    ],
    [
        PhotoPromptIssuedEvent.EVENT_NAME,
        toBoth(PushNotificationKindEnum.PHOTO_PROMPT_ISSUED),
    ],
    [CalendarTaskReminderDueEvent.EVENT_NAME, calendarTaskReminderOf],
    [
        CalendarEventCreatedEvent.EVENT_NAME,
        toPartner(
            PushNotificationKindEnum.CALENDAR_EVENT_ADDED,
            createdWith(CalendarEventVisibilityEnum.SHARED),
        ),
    ],
    [
        CalendarEventSharedEvent.EVENT_NAME,
        toPartner(PushNotificationKindEnum.CALENDAR_EVENT_ADDED),
    ],
    [
        NoteCreatedEvent.EVENT_NAME,
        toPartner(
            PushNotificationKindEnum.NOTE_SHARED,
            createdWith(NoteVisibilityEnum.SHARED),
        ),
    ],
    [
        NoteSharedEvent.EVENT_NAME,
        toPartner(PushNotificationKindEnum.NOTE_SHARED),
    ],
    [
        WishSetAsideEvent.EVENT_NAME,
        toPartner(PushNotificationKindEnum.WISH_SET_ASIDE, claimedByPartner),
    ],
    [
        WishRestoredEvent.EVENT_NAME,
        toPartner(
            PushNotificationKindEnum.WISH_AVAILABLE_AGAIN,
            claimedByPartner,
        ),
    ],
    [
        WishWithdrawnEvent.EVENT_NAME,
        toPartner(PushNotificationKindEnum.WISH_WITHDRAWN, claimedByPartner),
    ],
]);

const notificationOf = (event: OutboxEvent): PushNotification | null => {
    const rule = RULES.get(event.eventName) ?? null;
    return rule === null ? null : rule(event);
};

const keyOf = (notification: PushNotification): string =>
    JSON.stringify([
        notification.coupleId,
        notification.kind,
        notification.excludedPartnerId,
        notification.recipientId,
        notification.title,
    ]);

// The notifications of a batch of events, each once: five words sent in a row ring the other's phone once.
export function pushNotificationsOf(
    events: ReadonlyArray<OutboxEvent>,
): ReadonlyArray<PushNotification> {
    const notifications = events
        .map(notificationOf)
        .filter((notification) => notification !== null);
    return [...new Map(notifications.map((n) => [keyOf(n), n])).values()];
}
