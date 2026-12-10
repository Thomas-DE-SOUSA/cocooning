import {
    type DigestGesture,
    quietSinceOf,
} from '../models/notification-digest';
import { digestsWith, flushOf } from '../models/notification-digest-flush';
import type { PushNotification } from '../models/push-notification';
import type { NotificationDigestRepository } from '../ports/notification-digest.repository';
import type { PairedCoupleProvider } from '../ports/paired-couple.provider';

const unique = (values: ReadonlyArray<string>): ReadonlyArray<string> => [
    ...new Set(values),
];

// R16 (decision 0081): the groceries and the writing are grouped per recipient and key, and ring once quiet.
export class NotificationDigestService {
    constructor(
        private readonly notificationDigestRepository: NotificationDigestRepository,
        private readonly pairedCoupleProvider: PairedCoupleProvider,
    ) {}

    // One read of the partners, one of the digests touched, one write: never a query per gesture (core.md rule 9).
    async collect(
        gestures: ReadonlyArray<DigestGesture>,
        now: Date,
    ): Promise<void> {
        if (gestures.length === 0) return;
        const coupleIds = unique(gestures.map((g) => g.coupleId));
        const couples =
            await this.pairedCoupleProvider.findPartnersOf(coupleIds);
        const stored = await this.notificationDigestRepository.findOfKeys(
            coupleIds,
            unique(gestures.map((g) => g.key)),
        );
        const digests = digestsWith(stored, gestures, couples, now);
        if (digests.length === 0) return;
        await this.notificationDigestRepository.saveAll(digests);
    }

    // The notifications of the digests quiet for two minutes, which are emptied in the same transaction.
    async release(now: Date): Promise<ReadonlyArray<PushNotification>> {
        const quiet = await this.notificationDigestRepository.claimQuiet(
            quietSinceOf(now),
        );
        const { notifications, emptied } = flushOf(quiet, now);
        if (emptied.length > 0) {
            await this.notificationDigestRepository.saveAll(emptied);
        }
        return notifications;
    }
}
