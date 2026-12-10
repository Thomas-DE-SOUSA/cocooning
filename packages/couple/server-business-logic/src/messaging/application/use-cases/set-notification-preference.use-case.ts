import type { NotificationCategory } from '@cocooning/couple-shared-kernel/enums';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { NotificationPreferenceRepository } from '../../domain/ports/notification-preference.repository';

export type SetNotificationPreferenceCommand = {
    readonly category: NotificationCategory;
    readonly enabled: boolean;
};

// R18: a partner switches one category on or off for their own account; idempotent.
export class SetNotificationPreferenceUseCase {
    constructor(
        private readonly notificationPreferenceRepository: NotificationPreferenceRepository,
        private readonly dateTimeProvider: DateTimeProvider,
    ) {}

    async execute(
        context: ExecutionContext,
        command: SetNotificationPreferenceCommand,
    ): Promise<void> {
        await this.notificationPreferenceRepository.save(
            {
                coupleId: context.coupleId,
                partnerId: context.userId,
                category: command.category,
                enabled: command.enabled,
            },
            this.dateTimeProvider.now(),
        );
    }
}
