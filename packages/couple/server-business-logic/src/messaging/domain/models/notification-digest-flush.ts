import {
    type DigestGesture,
    digestWith,
    isQuiet,
    mayRing,
    type NotificationDigest,
} from './notification-digest';
import type { PushNotification } from './push-notification';

// The partners of a formed couple, to find the recipient of a gesture: the other one (R14).
export type CouplePartners = {
    readonly coupleId: string;
    readonly partnerIds: ReadonlyArray<string>;
};

const keyOf = (coupleId: string, recipientId: string, key: string): string =>
    JSON.stringify([coupleId, recipientId, key]);

const recipientsOf = (
    gesture: DigestGesture,
    couples: ReadonlyArray<CouplePartners>,
): ReadonlyArray<string> =>
    (
        couples.find((c) => c.coupleId === gesture.coupleId)?.partnerIds ?? []
    ).filter((partnerId) => partnerId !== gesture.actorId);

// R14, R16: each gesture of a batch, in order, counted in the digest of every partner but its author.
export function digestsWith(
    stored: ReadonlyArray<NotificationDigest>,
    gestures: ReadonlyArray<DigestGesture>,
    couples: ReadonlyArray<CouplePartners>,
    now: Date,
): ReadonlyArray<NotificationDigest> {
    const digests = new Map(
        stored.map((d) => [keyOf(d.coupleId, d.recipientId, d.key), d]),
    );
    const touched = new Map<string, NotificationDigest>();
    for (const gesture of gestures) {
        for (const recipientId of recipientsOf(gesture, couples)) {
            const key = keyOf(gesture.coupleId, recipientId, gesture.key);
            const digest = digestWith(
                digests.get(key) ?? null,
                gesture,
                recipientId,
                now,
            );
            digests.set(key, digest);
            touched.set(key, digest);
        }
    }
    return [...touched.values()];
}

export type DigestFlush = {
    readonly notifications: ReadonlyArray<PushNotification>;
    readonly emptied: ReadonlyArray<NotificationDigest>;
};

const notificationOf = (digest: NotificationDigest): PushNotification => ({
    coupleId: digest.coupleId,
    kind: digest.kind,
    category: digest.category,
    excludedPartnerId: null,
    recipientId: digest.recipientId,
    title: digest.title,
    detail: { count: digest.count, names: digest.names },
    path: digest.path,
});

const emptiedOf = (
    digest: NotificationDigest,
    lastSentAt: Date | null,
): NotificationDigest => ({ ...digest, count: 0, names: [], lastSentAt });

// R16: a quiet digest rings once and is emptied; one that counts nothing is emptied silently; a note that rang less
// than an hour ago keeps counting until the hour has passed.
export function flushOf(
    digests: ReadonlyArray<NotificationDigest>,
    now: Date,
): DigestFlush {
    const quiet = digests.filter((d) => isQuiet(d, now));
    const silent = quiet.filter((d) => d.count <= 0);
    const ringing = quiet.filter((d) => d.count > 0 && mayRing(d, now));
    return {
        notifications: ringing.map(notificationOf),
        emptied: [
            ...silent.map((d) => emptiedOf(d, d.lastSentAt)),
            ...ringing.map((d) => emptiedOf(d, now)),
        ],
    };
}
