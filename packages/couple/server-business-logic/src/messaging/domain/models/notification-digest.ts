import type { PushNotification } from './push-notification';

// R16 (decision 0081): a grouped notification leaves two minutes after the last gesture of the other.
export const NOTIFICATION_DIGEST_QUIET_MS = 2 * 60 * 1000;
// R16: the writing in one note rings at most once an hour.
export const NOTE_WRITING_NOTIFICATION_MIN_INTERVAL_MS = 60 * 60 * 1000;
// R16: three names at most, then « et N autres ».
export const NOTIFICATION_DIGEST_MAX_NAMES = 3;
// R16: the key of the writing in a note, `NOTE:<noteId>`.
export const NOTE_WRITING_DIGEST_KEY_PREFIX = 'NOTE:';
// R16: the products to buy in my home, put there by the other partner (decision 0087), and the changes of the
// products and aisles of the couple.
export const GROCERIES_HOME_DIGEST_KEY = 'GROCERIES:HOME';
export const GROCERIES_CATALOG_DIGEST_KEY = 'GROCERIES:CATALOG';

type DigestedNotice = Pick<
    PushNotification,
    'kind' | 'category' | 'title' | 'path'
>;

// One gesture of a partner that a rule groups under a key instead of ringing at once (R16): +1 with the name of what
// was added, -1 with the name of what was taken back (« on l'a » again before the digest left).
export type DigestGesture = DigestedNotice & {
    readonly coupleId: string;
    readonly actorId: string;
    readonly key: string;
    readonly count: number;
    readonly name: string | null;
};

// The gestures grouped for one recipient under one key, since the digest was last emptied.
export type NotificationDigest = DigestedNotice & {
    readonly coupleId: string;
    readonly recipientId: string;
    readonly key: string;
    readonly count: number;
    readonly names: ReadonlyArray<string>;
    readonly lastGestureAt: Date;
    readonly lastSentAt: Date | null;
};

const namesWith = (
    names: ReadonlyArray<string>,
    { count, name }: DigestGesture,
): ReadonlyArray<string> => {
    if (name === null) return names;
    if (count < 0) return names.filter((n) => n !== name);
    if (names.includes(name) || names.length >= NOTIFICATION_DIGEST_MAX_NAMES) {
        return names;
    }
    return [...names, name];
};

// R16: the gesture counts in the digest of its recipient; the latest gesture names the thing and its path.
export function digestWith(
    digest: NotificationDigest | null,
    gesture: DigestGesture,
    recipientId: string,
    now: Date,
): NotificationDigest {
    const base = digest ?? {
        recipientId,
        count: 0,
        names: [],
        lastSentAt: null,
    };
    return {
        coupleId: gesture.coupleId,
        recipientId: base.recipientId,
        key: gesture.key,
        kind: gesture.kind,
        category: gesture.category,
        title: gesture.title,
        path: gesture.path,
        count: base.count + gesture.count,
        names: namesWith(base.names, gesture),
        lastGestureAt: now,
        lastSentAt: base.lastSentAt,
    };
}

export const quietSinceOf = (now: Date): Date =>
    new Date(now.getTime() - NOTIFICATION_DIGEST_QUIET_MS);

export const isQuiet = (digest: NotificationDigest, now: Date): boolean =>
    digest.lastGestureAt.getTime() <= quietSinceOf(now).getTime();

// R16: a note rings again only an hour after its last notification.
export const mayRing = (digest: NotificationDigest, now: Date): boolean =>
    !digest.key.startsWith(NOTE_WRITING_DIGEST_KEY_PREFIX) ||
    digest.lastSentAt === null ||
    now.getTime() - digest.lastSentAt.getTime() >=
        NOTE_WRITING_NOTIFICATION_MIN_INTERVAL_MS;
