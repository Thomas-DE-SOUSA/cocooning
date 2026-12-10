import type { NotificationPreferencesResponse } from '@cocooning/couple-contract/messaging';
import type { NotificationCategory } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';

// R18: the categories of notification of the signed-in partner, for all of their phones.
export abstract class NotificationPreferencesGateway {
    abstract listNotificationPreferences(): Promise<
        Result<NotificationPreferencesResponse, ApiError>
    >;
    abstract setNotificationPreference(
        category: NotificationCategory,
        enabled: boolean,
    ): Promise<Result<null, ApiError>>;
}
