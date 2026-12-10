import { Module } from '@nestjs/common';
import {
    FlashMessageRepository,
    InstantPhotoRepository,
    NotificationDigestRepository,
    NotificationPreferenceRepository,
    OutboxEventRepository,
    PairedCoupleProvider,
    PhotoPromptRepository,
    PushSubscriptionRepository,
    UrgentAlertLimiter,
} from '@cocooning/couple-server-business-logic/messaging';
import {
    InMemoryUrgentAlertLimiter,
    PairedCouplePrismaProvider,
    webPushNotificationSenderProvider,
} from './secondary/providers';
import {
    FlashMessagePrismaRepository,
    InstantPhotoPrismaRepository,
    NotificationDigestPrismaRepository,
    NotificationPreferencePrismaRepository,
    OutboxEventPrismaRepository,
    PhotoPromptPrismaRepository,
    PushSubscriptionPrismaRepository,
} from './secondary/repositories';

// FileStorage is provided once, by the global StorageModule of AppModule (wiring.md rule 9).
const adapters = [
    {
        provide: FlashMessageRepository,
        useClass: FlashMessagePrismaRepository,
    },
    {
        provide: InstantPhotoRepository,
        useClass: InstantPhotoPrismaRepository,
    },
    { provide: PhotoPromptRepository, useClass: PhotoPromptPrismaRepository },
    { provide: PairedCoupleProvider, useClass: PairedCouplePrismaProvider },
    {
        provide: PushSubscriptionRepository,
        useClass: PushSubscriptionPrismaRepository,
    },
    { provide: OutboxEventRepository, useClass: OutboxEventPrismaRepository },
    {
        provide: NotificationDigestRepository,
        useClass: NotificationDigestPrismaRepository,
    },
    {
        provide: NotificationPreferenceRepository,
        useClass: NotificationPreferencePrismaRepository,
    },
    { provide: UrgentAlertLimiter, useClass: InMemoryUrgentAlertLimiter },
];

@Module({
    providers: [...adapters, webPushNotificationSenderProvider],
    exports: [
        ...adapters.map(({ provide }) => provide),
        webPushNotificationSenderProvider.provide,
    ],
})
export class MessagingSecondaryModule {}
