import {
    type NotificationCategory,
    NotificationCategoryEnum,
    type PushNotificationKind,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import { agendaPathOf, dayOf, pathWith, titleOf } from './notification-paths';
import type { OutboxEvent } from './outbox-event';
import type { PushNotification } from './push-notification';

// What one notification says and opens, whoever receives it (R15, R17).
export type Notice = Pick<
    PushNotification,
    'kind' | 'category' | 'title' | 'detail' | 'path'
>;

export type NoticeOf = (event: OutboxEvent) => Notice;

const discreet = (
    kind: PushNotificationKind,
    category: NotificationCategory | null,
): Notice => ({
    kind,
    category,
    title: null,
    detail: null,
    path: WebRouterEnum.MESSAGES,
});

// R10: a word or a photo stays discreet, neither its text nor the photo; it opens the messages.
export const messageReceived: NoticeOf = () =>
    discreet(
        PushNotificationKindEnum.MESSAGE_RECEIVED,
        NotificationCategoryEnum.MESSAGES,
    );

// R18: the photo prompt is no gesture of the other, it belongs to no category.
export const photoPromptIssued: NoticeOf = () =>
    discreet(PushNotificationKindEnum.PHOTO_PROMPT_ISSUED, null);

// R15, R17: the event by its title and its day (« du samedi 12 »), the agenda on that day.
export const calendarEventNoticeOf =
    (kind: PushNotificationKind): NoticeOf =>
    ({ data }) => {
        const day = dayOf(data);
        return {
            kind,
            category: NotificationCategoryEnum.AGENDA,
            title: titleOf(data),
            detail: day === null ? null : { day },
            path: agendaPathOf(day),
        };
    };

export const calendarEventAdded: NoticeOf = calendarEventNoticeOf(
    PushNotificationKindEnum.CALENDAR_EVENT_ADDED,
);

// R15, R17: the thing by its title, its page (or its tab once deleted) as the event says.
export const thingNoticeOf =
    (
        kind: PushNotificationKind,
        category: NotificationCategory,
        pathOf: (event: OutboxEvent) => string,
    ): NoticeOf =>
    (event) => ({
        kind,
        category,
        title: titleOf(event.data),
        detail: null,
        path: pathOf(event),
    });

// R17: a note opens in the editor of « Nos listes », the only page of a note the PWA shows (decision 0065).
export const noteShared: NoticeOf = thingNoticeOf(
    PushNotificationKindEnum.NOTE_SHARED,
    NotificationCategoryEnum.NOTES,
    ({ aggregateId }) =>
        pathWith(WebRouterEnum.NOTE_LIST, 'noteId', aggregateId),
);

// R10 to R12 of wishlist: the wish by its title, the Wishlist tab.
export const wishNoticeOf =
    (kind: PushNotificationKind): NoticeOf =>
    ({ data }) => ({
        kind,
        category: NotificationCategoryEnum.WISHLIST,
        title: titleOf(data),
        detail: null,
        path: WebRouterEnum.WISHLIST,
    });
