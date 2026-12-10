import type { PrismaService } from '@cocooning/couple-prisma/nest';
import type { NotificationDigest } from '@cocooning/couple-server-business-logic/messaging';
import {
    DIGEST_CATEGORIES,
    DIGEST_KINDS,
    type NotificationDigestRow,
} from '../mappers';

type Transaction = PrismaService['current'];

// The digests under these keys, locked until the transaction ends so that a second relay merges after the first.
export const selectDigestsOfKeys = (
    tx: Transaction,
    coupleIds: ReadonlyArray<string>,
    keys: ReadonlyArray<string>,
): Promise<NotificationDigestRow[]> => tx.$queryRaw<NotificationDigestRow[]>`
    SELECT * FROM "messaging_notification_digest"
    WHERE "couple_id" = ANY(${[...coupleIds]}::uuid[]) AND "key" = ANY(${[...keys]}::text[])
        AND "kind" = ANY(${DIGEST_KINDS}::text[]) AND "category" = ANY(${DIGEST_CATEGORIES}::text[])
    ORDER BY "couple_id", "recipient_id", "key" FOR UPDATE`;

// R16: the open digests with no gesture since quietSince, across couples; SKIP LOCKED leaves them to one relay.
export const claimQuietDigests = (
    tx: Transaction,
    quietSince: Date,
): Promise<NotificationDigestRow[]> => tx.$queryRaw<NotificationDigestRow[]>`
    SELECT * FROM "messaging_notification_digest"
    WHERE "last_gesture_at" <= ${quietSince} AND ("count" <> 0 OR "names" <> '[]'::jsonb)
        AND "kind" = ANY(${DIGEST_KINDS}::text[]) AND "category" = ANY(${DIGEST_CATEGORIES}::text[])
    ORDER BY "couple_id", "recipient_id", "key" FOR UPDATE SKIP LOCKED`;

// One statement for every digest (core.md rule 9): created, or replaced by its (couple_id, recipient_id, key).
// A TIMESTAMP column ignores the zone of an ISO string, so the UTC instant lands as stored by Prisma.
export const upsertDigests = (
    tx: Transaction,
    digests: ReadonlyArray<NotificationDigest>,
): Promise<number> => tx.$executeRaw`
    INSERT INTO "messaging_notification_digest"
        ("couple_id", "recipient_id", "key", "kind", "category", "title", "path", "count", "names", "last_gesture_at", "last_sent_at")
    SELECT * FROM unnest(
        ${digests.map((d) => d.coupleId)}::uuid[],
        ${digests.map((d) => d.recipientId)}::uuid[],
        ${digests.map((d) => d.key)}::text[],
        ${digests.map((d) => d.kind)}::text[],
        ${digests.map((d) => d.category)}::text[],
        ${digests.map((d) => d.title)}::text[],
        ${digests.map((d) => d.path)}::text[],
        ${digests.map((d) => d.count)}::int[],
        ${digests.map((d) => JSON.stringify(d.names))}::jsonb[],
        ${digests.map((d) => d.lastGestureAt.toISOString())}::timestamp(3)[],
        ${digests.map((d) => d.lastSentAt?.toISOString() ?? null)}::timestamp(3)[]
    )
    ON CONFLICT ("couple_id", "recipient_id", "key") DO UPDATE SET
        "kind" = EXCLUDED."kind", "category" = EXCLUDED."category", "title" = EXCLUDED."title",
        "path" = EXCLUDED."path", "count" = EXCLUDED."count", "names" = EXCLUDED."names",
        "last_gesture_at" = EXCLUDED."last_gesture_at", "last_sent_at" = EXCLUDED."last_sent_at"`;
