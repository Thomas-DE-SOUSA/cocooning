import type { NotificationDigest } from '../models/notification-digest';

// R16: the digests of the groceries and the writing; (coupleId, recipientId, key) is unique.
export abstract class NotificationDigestRepository {
    // The digests under these keys for these couples, held by the running transaction until it ends.
    abstract findOfKeys(
        coupleIds: ReadonlyArray<string>,
        keys: ReadonlyArray<string>,
    ): Promise<ReadonlyArray<NotificationDigest>>;
    // R16: the relay's read across couples of the digests that count something and had no gesture since quietSince,
    // held by the running transaction so that a second relay skips them.
    abstract claimQuiet(
        quietSince: Date,
    ): Promise<ReadonlyArray<NotificationDigest>>;
    // One statement: each digest created or replaced by its (coupleId, recipientId, key).
    abstract saveAll(digests: ReadonlyArray<NotificationDigest>): Promise<void>;
}
