import type { FactoryProvider } from '@nestjs/common';
import {
    ListNotificationPreferencesUseCase,
    NotificationPreferenceRepository,
    SetNotificationPreferenceUseCase,
} from '@cocooning/couple-server-business-logic/messaging';
import { DateTimeProvider } from '@cocooning/shared-kernel/ports';

// R18: the use cases of the settings of each partner's notifications.
export const notificationPreferenceUseCases: ReadonlyArray<FactoryProvider> = [
    {
        provide: ListNotificationPreferencesUseCase,
        inject: [NotificationPreferenceRepository],
        useFactory: (preferences: NotificationPreferenceRepository) =>
            new ListNotificationPreferencesUseCase(preferences),
    },
    {
        provide: SetNotificationPreferenceUseCase,
        inject: [NotificationPreferenceRepository, DateTimeProvider],
        useFactory: (
            preferences: NotificationPreferenceRepository,
            clock: DateTimeProvider,
        ) => new SetNotificationPreferenceUseCase(preferences, clock),
    },
];
