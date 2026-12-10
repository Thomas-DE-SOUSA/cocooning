import type { NotificationDigest } from '@cocooning/couple-server-business-logic/messaging';
import {
    NotificationCategoryEnum,
    PushNotificationKindEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { parseEnum } from '@cocooning/shared-kernel/utils';

// A row of messaging_notification_digest, read by raw SQL (adapters.md rule 4).
export type NotificationDigestRow = {
    readonly couple_id: string;
    readonly recipient_id: string;
    readonly key: string;
    readonly kind: string;
    readonly category: string;
    readonly title: string | null;
    readonly path: string;
    readonly count: number;
    readonly names: unknown;
    readonly last_gesture_at: Date;
    readonly last_sent_at: Date | null;
};

// The queries read only the kinds and categories of today: a digest of a value since removed is never read, so a
// stale row cannot block the relay (decision 0051), and parseEnum only narrows the type.
export const DIGEST_KINDS: ReadonlyArray<string> = Object.values(
    PushNotificationKindEnum,
);
export const DIGEST_CATEGORIES: ReadonlyArray<string> = Object.values(
    NotificationCategoryEnum,
);

const namesOf = (names: unknown): ReadonlyArray<string> =>
    Array.isArray(names)
        ? names.filter((name): name is string => typeof name === 'string')
        : [];

export const toNotificationDigest = (
    row: NotificationDigestRow,
): NotificationDigest => ({
    coupleId: row.couple_id,
    recipientId: row.recipient_id,
    key: row.key,
    kind: parseEnum(row.kind, PushNotificationKindEnum, 'notification kind'),
    category: parseEnum(
        row.category,
        NotificationCategoryEnum,
        'notification category',
    ),
    title: row.title,
    path: row.path,
    count: row.count,
    names: namesOf(row.names),
    lastGestureAt: row.last_gesture_at,
    lastSentAt: row.last_sent_at,
});
