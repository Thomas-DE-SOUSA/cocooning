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

// R15, R17: the event by its title, and the agenda on its day when the event says it.
export const calendarEventAdded: NoticeOf = ({ data }) => {
    const day = dayOf(data);
    return {
        kind: PushNotificationKindEnum.CALENDAR_EVENT_ADDED,
        category: NotificationCategoryEnum.AGENDA,
        title: titleOf(data),
        detail: day === null ? null : { day },
        path: agendaPathOf(day),
    };
};

// R17: a note opens in the editor of « Nos listes », the only page of a note the PWA shows (decision 0065).
export const noteShared: NoticeOf = ({ data, aggregateId }) => ({
    kind: PushNotificationKindEnum.NOTE_SHARED,
    category: NotificationCategoryEnum.NOTES,
    title: titleOf(data),
    detail: null,
    path: pathWith(WebRouterEnum.NOTE_LIST, 'noteId', aggregateId),
});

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
