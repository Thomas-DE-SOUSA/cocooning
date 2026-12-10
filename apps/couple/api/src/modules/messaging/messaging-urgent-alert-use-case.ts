import type { FactoryProvider } from '@nestjs/common';
import {
    NotificationDigestRepository,
    NotificationPreferenceRepository,
    PairedCoupleProvider,
    PushNotificationSender,
    PushSubscriptionRepository,
    SendUrgentAlertUseCase,
    UrgentAlertLimiter,
} from '@cocooning/couple-server-business-logic/messaging';
import { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import { pushNotificationServiceOf } from './messaging-relay-use-case';

// R19, R20 (decision 0083): the urgent alert, sent by the same PushNotificationService as the relay, outside it.
export const urgentAlertUseCase: FactoryProvider<SendUrgentAlertUseCase> = {
    provide: SendUrgentAlertUseCase,
    inject: [
        NotificationDigestRepository,
        PairedCoupleProvider,
        PushSubscriptionRepository,
        NotificationPreferenceRepository,
        PushNotificationSender,
        UrgentAlertLimiter,
        DateTimeProvider,
    ],
    useFactory: (
        digests: NotificationDigestRepository,
        pairedCouples: PairedCoupleProvider,
        subscriptions: PushSubscriptionRepository,
        preferences: NotificationPreferenceRepository,
        sender: PushNotificationSender,
        limiter: UrgentAlertLimiter,
        clock: DateTimeProvider,
    ) =>
        new SendUrgentAlertUseCase(
            pushNotificationServiceOf({
                digests,
                pairedCouples,
                subscriptions,
                preferences,
                sender,
            }),
            limiter,
            clock,
        ),
};
