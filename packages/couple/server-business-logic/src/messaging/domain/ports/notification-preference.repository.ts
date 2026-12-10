import type { NotificationPreference } from '../models/notification-preference';

// R18: the settings of each partner; (coupleId, partnerId, category) is unique, no row means switched on.
export abstract class NotificationPreferenceRepository {
    // A partner's own settings only (core.md rule 27).
    abstract findOfPartner(
        coupleId: string,
        partnerId: string,
    ): Promise<ReadonlyArray<NotificationPreference>>;
    // Idempotent: the same setting saved twice leaves one row, at the latest instant.
    abstract save(preference: NotificationPreference, now: Date): Promise<void>;
    // The categories switched off by the partners of the given couples, in one query for the relay (core.md rule 9).
    abstract findSwitchedOffOfCouples(
        coupleIds: ReadonlyArray<string>,
    ): Promise<ReadonlyArray<NotificationPreference>>;
}
