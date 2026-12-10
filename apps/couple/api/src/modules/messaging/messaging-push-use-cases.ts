import type { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    GetPushPublicKeyUseCase,
    PushSubscriptionPreconditionService,
    PushSubscriptionRegistrationService,
    PushSubscriptionRepository,
    SubscribePushNotificationsUseCase,
    UnsubscribePushNotificationsUseCase,
} from '@cocooning/couple-server-business-logic/messaging';
import { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { Environment } from '../../env';

// The use cases of the push subscriptions; domain services are created inline (decision 0005).
export const pushUseCases: ReadonlyArray<FactoryProvider> = [
    {
        provide: SubscribePushNotificationsUseCase,
        inject: [PushSubscriptionRepository, DateTimeProvider],
        useFactory: (
            subscriptions: PushSubscriptionRepository,
            clock: DateTimeProvider,
        ) =>
            new SubscribePushNotificationsUseCase(
                subscriptions,
                new PushSubscriptionRegistrationService(subscriptions),
                clock,
            ),
    },
    {
        provide: UnsubscribePushNotificationsUseCase,
        inject: [PushSubscriptionRepository],
        useFactory: (subscriptions: PushSubscriptionRepository) =>
            new UnsubscribePushNotificationsUseCase(
                subscriptions,
                new PushSubscriptionPreconditionService(subscriptions),
            ),
    },
    {
        provide: GetPushPublicKeyUseCase,
        inject: [ConfigService],
        useFactory: (config: ConfigService<Environment, true>) =>
            new GetPushPublicKeyUseCase(
                config.getOrThrow('WEB_PUSH_VAPID_PUBLIC_KEY', { infer: true }),
            ),
    },
];
