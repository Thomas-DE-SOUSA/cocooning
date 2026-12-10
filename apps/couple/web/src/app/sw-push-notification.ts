import type { PushNotificationKind } from '@cocooning/couple-shared-kernel/enums';
import { WebRouterEnum } from '@cocooning/couple-shared-kernel/routers';
import generic from '../i18n/locales/fr/generic.json';
import push from '../i18n/locales/fr/messaging/push.json';
import {
    type PushNotificationAlarm,
    pushAlarmOf,
    pushTagOf,
} from './sw-push-alarm';
import { payloadOf } from './sw-push-payload';
import { pushPhraseOf } from './sw-push-phrase';

export type PushNotificationDisplay = {
    readonly title: string;
    readonly body: string;
    readonly tag: string;
    readonly url: string;
    readonly alarm: PushNotificationAlarm | null;
};

// The icon of the manifest (src/app/manifest.ts); a badge needs a monochrome icon, which the PWA does not have yet.
export const PUSH_NOTIFICATION_ICON = '/icons/icon-192.png';

const GENERIC: PushNotificationDisplay = {
    title: generic.app.name,
    body: push.notification.generic,
    tag: 'GENERIC',
    url: WebRouterEnum.HOME,
    alarm: null,
};

// The tab of a kind, opened when an older payload carries no path (R17).
const TAB_OF_KIND: Readonly<Record<PushNotificationKind, string>> = {
    MESSAGE_RECEIVED: WebRouterEnum.MESSAGES,
    PHOTO_PROMPT_ISSUED: WebRouterEnum.MESSAGES,
    CALENDAR_EVENT_ADDED: WebRouterEnum.AGENDA,
    CALENDAR_EVENT_EDITED: WebRouterEnum.AGENDA,
    CALENDAR_EVENT_DELETED: WebRouterEnum.AGENDA,
    CALENDAR_TASK_ADDED: WebRouterEnum.AGENDA,
    CALENDAR_TASK_EDITED: WebRouterEnum.AGENDA,
    CALENDAR_TASK_DELETED: WebRouterEnum.AGENDA,
    CALENDAR_TASK_CHECKED: WebRouterEnum.AGENDA,
    CALENDAR_TASK_REMINDER: WebRouterEnum.AGENDA,
    NOTE_SHARED: WebRouterEnum.NOTE_LISTS,
    NOTE_DELETED: WebRouterEnum.NOTE_LISTS,
    NOTE_WRITTEN: WebRouterEnum.NOTE_LISTS,
    WISH_ADDED: WebRouterEnum.WISHLIST,
    WISH_EDITED: WebRouterEnum.WISHLIST,
    WISH_DELETED: WebRouterEnum.WISHLIST,
    WISH_SET_ASIDE: WebRouterEnum.WISHLIST,
    WISH_AVAILABLE_AGAIN: WebRouterEnum.WISHLIST,
    WISH_WITHDRAWN: WebRouterEnum.WISHLIST,
    OUTING_ADDED: WebRouterEnum.OUTINGS,
    OUTING_EDITED: WebRouterEnum.OUTINGS,
    OUTING_DELETED: WebRouterEnum.OUTINGS,
    OUTING_DONE: WebRouterEnum.OUTINGS,
    OUTING_REVISITED: WebRouterEnum.OUTINGS,
    OUTING_MEMORY_EDITED: WebRouterEnum.OUTINGS,
    OUTING_PHOTO_ADDED: WebRouterEnum.OUTINGS,
    GROCERIES_HOME_CHANGED: WebRouterEnum.NOTE_LISTS,
    GROCERIES_CATALOG_CHANGED: WebRouterEnum.NOTE_LISTS,
    URGENT_ALERT: WebRouterEnum.MESSAGES,
};

// R15, R17 (decision 0081): the sentence of the kind with the detail of the payload, and the route it opens. One
// notification per thing: a later one of the same thing replaces it (tag), but an urgent alert rings each time (R19).
export function pushNotificationOf(
    payload: string | null,
    receivedAt: number,
): PushNotificationDisplay {
    const read = payloadOf(payload);
    if (read === null) return GENERIC;
    const url = read.path ?? TAB_OF_KIND[read.kind];
    const parts = [read.kind, url, read.title].filter((part) => part !== null);
    return {
        ...pushPhraseOf(read),
        tag: pushTagOf(read.kind, parts, receivedAt),
        url,
        alarm: pushAlarmOf(read.kind),
    };
}

const isAppRoute = (value: unknown): value is string =>
    typeof value === 'string' &&
    value.startsWith('/') &&
    !value.startsWith('//');

// The data of a shown notification comes back on the tap; anything but a route of the app opens the home screen.
export function notificationUrlOf(data: unknown): string {
    if (typeof data !== 'object' || data === null) return WebRouterEnum.HOME;
    return 'url' in data && isAppRoute(data.url)
        ? data.url
        : WebRouterEnum.HOME;
}
