import type { NotificationCategory } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { NotificationPreferencesGateway } from '../../domain/ports/notification-preferences.gateway';

// R18: one category switched on or off for all the phones of the signed-in partner; sending it again changes nothing.
export class SetNotificationPreferenceUseCase {
    constructor(
        private readonly notificationPreferencesGateway: NotificationPreferencesGateway,
    ) {}

    execute(
        category: NotificationCategory,
        enabled: boolean,
    ): Promise<Result<null, ApiError>> {
        return this.notificationPreferencesGateway.setNotificationPreference(
            category,
            enabled,
        );
    }
}
