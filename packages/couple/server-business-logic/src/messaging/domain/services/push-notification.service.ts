import type { NotificationPlanner } from '../models/notification-planner';
import {
    deliveredCountOf,
    deliveriesOf,
    goneSubscriptionsOf,
} from '../models/push-delivery';
import type { OutboxEvent } from '../models/outbox-event';
import type {
    PushDelivery,
    PushDeliveryReport,
    PushNotification,
} from '../models/push-notification';
import type { NotificationPreferenceRepository } from '../ports/notification-preference.repository';
import type { PushNotificationSender } from '../ports/push-notification-sender';
import type { PushSubscriptionRepository } from '../ports/push-subscription.repository';
import type { NotificationDigestService } from './notification-digest.service';

export class PushNotificationService {
    constructor(
        private readonly planner: NotificationPlanner,
        private readonly notificationDigestService: NotificationDigestService,
        private readonly pushSubscriptionRepository: PushSubscriptionRepository,
        private readonly notificationPreferenceRepository: NotificationPreferenceRepository,
        private readonly pushNotificationSender: PushNotificationSender,
    ) {}

    // R10, R16: the notifications of the batch ring now, its grouped gestures join their digests, and the digests
    // quiet for two minutes ring with them.
    async notify(events: ReadonlyArray<OutboxEvent>, now: Date): Promise<void> {
        const { notifications, gestures } = this.planner(events);
        await this.notificationDigestService.collect(gestures, now);
        const released = await this.notificationDigestService.release(now);
        await this.deliver([...notifications, ...released]);
    }

    // R19, R20 (decision 0083): one notification sent at once to its phones, whatever their owner switched off; the
    // number of phones the push service accepted it for.
    async sendNow(notification: PushNotification): Promise<number> {
        const subscriptions =
            await this.pushSubscriptionRepository.findOfCouples([
                notification.coupleId,
            ]);
        const reports = await this.send(
            deliveriesOf([notification], subscriptions, []),
        );
        return deliveredCountOf(reports);
    }

    // R11, R18: one read of the phones, one of the categories switched off, one send of every delivery. A category
    // switched off is dropped, never kept for later.
    private async deliver(
        notifications: ReadonlyArray<PushNotification>,
    ): Promise<void> {
        if (notifications.length === 0) return;
        const coupleIds = [...new Set(notifications.map((n) => n.coupleId))];
        const subscriptions =
            await this.pushSubscriptionRepository.findOfCouples(coupleIds);
        const switchedOff =
            await this.notificationPreferenceRepository.findSwitchedOffOfCouples(
                coupleIds,
            );
        await this.send(
            deliveriesOf(notifications, subscriptions, switchedOff),
        );
    }

    // R11: one send of every delivery, one delete of the phones the push service forgot.
    private async send(
        deliveries: ReadonlyArray<PushDelivery>,
    ): Promise<ReadonlyArray<PushDeliveryReport>> {
        if (deliveries.length === 0) return [];
        const reports = await this.pushNotificationSender.sendAll(deliveries);
        const gone = goneSubscriptionsOf(reports);
        if (gone.length > 0) await this.pushSubscriptionRepository.forget(gone);
        return reports;
    }
}
