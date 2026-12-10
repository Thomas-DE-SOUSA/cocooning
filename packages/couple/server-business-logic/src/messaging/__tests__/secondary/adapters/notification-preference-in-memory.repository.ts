import type { NotificationPreference } from '../../../domain/models/notification-preference';
import { NotificationPreferenceRepository } from '../../../domain/ports/notification-preference.repository';

export type StoredNotificationPreference = NotificationPreference & {
    readonly updatedAt: Date;
};

const keyOf = ({ coupleId, partnerId, category }: NotificationPreference) =>
    `${coupleId}:${partnerId}:${category}`;

// Mimics messaging_notification_preference: one row per (couple, partner, category), upserted.
export class NotificationPreferenceInMemoryRepository extends NotificationPreferenceRepository {
    private rows: ReadonlyMap<string, StoredNotificationPreference> = new Map();

    get stored(): ReadonlyArray<StoredNotificationPreference> {
        return [...this.rows.values()];
    }

    override findOfPartner(
        coupleId: string,
        partnerId: string,
    ): Promise<ReadonlyArray<NotificationPreference>> {
        return Promise.resolve(
            this.stored.filter(
                (p) => p.coupleId === coupleId && p.partnerId === partnerId,
            ),
        );
    }

    override save(
        preference: NotificationPreference,
        now: Date,
    ): Promise<void> {
        this.rows = new Map([
            ...this.rows,
            [keyOf(preference), { ...preference, updatedAt: now }],
        ]);
        return Promise.resolve();
    }

    override findSwitchedOffOfCouples(
        coupleIds: ReadonlyArray<string>,
    ): Promise<ReadonlyArray<NotificationPreference>> {
        return Promise.resolve(
            this.stored.filter(
                (p) => coupleIds.includes(p.coupleId) && !p.enabled,
            ),
        );
    }
}
