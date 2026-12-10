import {
    CalendarEventVisibilityEnum,
    NoteVisibilityEnum,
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
import { claimedByPartner, createdWith } from './push-notification-conditions';
import {
    calendarEventAdded,
    messageReceived,
    noteShared,
    photoPromptIssued,
    wishNoticeOf,
} from './push-notification-notices';
import type { PushNotification } from './push-notification';
import { calendarTaskReminderOf } from './push-notification-reminder';
import {
    type NotificationRule,
    toBoth,
    toPartner,
} from './push-notification-rules';

// The explicit table of EVENT_NAME to notification (decision 0004): R10 to R18 of messaging, R10 and R21 of agenda,
// R9 of notes, R10 to R12 of wishlist. Each rule gives the kind, the category, the recipients, the detail and the path.
const RULES: ReadonlyMap<string, NotificationRule> = new Map([
    [FlashMessageSentEvent.EVENT_NAME, toPartner(messageReceived)],
    [InstantPhotoSentEvent.EVENT_NAME, toPartner(messageReceived)],
    [PhotoPromptIssuedEvent.EVENT_NAME, toBoth(photoPromptIssued)],
    [CalendarTaskReminderDueEvent.EVENT_NAME, calendarTaskReminderOf],
    [
        CalendarEventCreatedEvent.EVENT_NAME,
        toPartner(
            calendarEventAdded,
            createdWith(CalendarEventVisibilityEnum.SHARED),
        ),
    ],
    [CalendarEventSharedEvent.EVENT_NAME, toPartner(calendarEventAdded)],
    [
        NoteCreatedEvent.EVENT_NAME,
        toPartner(noteShared, createdWith(NoteVisibilityEnum.SHARED)),
    ],
    [NoteSharedEvent.EVENT_NAME, toPartner(noteShared)],
    [
        WishSetAsideEvent.EVENT_NAME,
        toPartner(
            wishNoticeOf(PushNotificationKindEnum.WISH_SET_ASIDE),
            claimedByPartner,
        ),
    ],
    [
        WishRestoredEvent.EVENT_NAME,
        toPartner(
            wishNoticeOf(PushNotificationKindEnum.WISH_AVAILABLE_AGAIN),
            claimedByPartner,
        ),
    ],
    [
        WishWithdrawnEvent.EVENT_NAME,
        toPartner(
            wishNoticeOf(PushNotificationKindEnum.WISH_WITHDRAWN),
            claimedByPartner,
        ),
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
        notification.category,
        notification.excludedPartnerId,
        notification.recipientId,
        notification.title,
        notification.detail,
        notification.path,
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
