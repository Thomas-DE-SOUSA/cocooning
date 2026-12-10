import type { NotificationDigest } from '../../../domain/models/notification-digest';
import { NotificationDigestRepository } from '../../../domain/ports/notification-digest.repository';

const keyOf = ({ coupleId, recipientId, key }: NotificationDigest): string =>
    JSON.stringify([coupleId, recipientId, key]);

// R16: the open digest counts something or still names something.
const isOpen = ({ count, names }: NotificationDigest): boolean =>
    count !== 0 || names.length > 0;

// Mimics messaging_notification_digest: one row per (couple, recipient, key), replaced as a whole.
export class NotificationDigestInMemoryRepository extends NotificationDigestRepository {
    private rows: ReadonlyMap<string, NotificationDigest> = new Map();

    get stored(): ReadonlyArray<NotificationDigest> {
        return [...this.rows.values()];
    }

    seed(digest: NotificationDigest): void {
        this.rows = new Map([...this.rows, [keyOf(digest), digest]]);
    }

    override findOfKeys(
        coupleIds: ReadonlyArray<string>,
        keys: ReadonlyArray<string>,
    ): Promise<ReadonlyArray<NotificationDigest>> {
        return Promise.resolve(
            this.stored.filter(
                (d) => coupleIds.includes(d.coupleId) && keys.includes(d.key),
            ),
        );
    }

    override claimQuiet(
        quietSince: Date,
    ): Promise<ReadonlyArray<NotificationDigest>> {
        return Promise.resolve(
            this.stored.filter(
                (d) =>
                    isOpen(d) &&
                    d.lastGestureAt.getTime() <= quietSince.getTime(),
            ),
        );
    }

    override saveAll(
        digests: ReadonlyArray<NotificationDigest>,
    ): Promise<void> {
        this.rows = new Map([
            ...this.rows,
            ...digests.map((d): [string, NotificationDigest] => [keyOf(d), d]),
        ]);
        return Promise.resolve();
    }
}
