import type { NotificationPreferencesResponse } from '@cocooning/couple-contract/messaging';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { NotificationPreferencesGateway } from '../../domain/ports/notification-preferences.gateway';

// R18: the six categories of the signed-in partner, in the order of « Nous ».
export class ListNotificationPreferencesUseCase {
    constructor(
        private readonly notificationPreferencesGateway: NotificationPreferencesGateway,
    ) {}

    execute(): Promise<Result<NotificationPreferencesResponse, ApiError>> {
        return this.notificationPreferencesGateway.listNotificationPreferences();
    }
}
