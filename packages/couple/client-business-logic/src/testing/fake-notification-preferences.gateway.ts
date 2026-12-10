import type { NotificationPreferencesResponse } from '@cocooning/couple-contract/messaging';
import {
    type NotificationCategory,
    NotificationCategoryEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import { NotificationPreferencesGateway } from '../messaging/domain/ports/notification-preferences.gateway';
import type { ApiError } from '../shared/api-error';

// R18: the six categories in the order of « Nous », all switched on but the groceries.
export const A_NOTIFICATION_PREFERENCE_LIST: NotificationPreferencesResponse = {
    items: Object.values(NotificationCategoryEnum).map((category) => ({
        category,
        enabled: category !== NotificationCategoryEnum.GROCERIES,
    })),
};

export type NotificationPreferencesGatewayCall =
    | { readonly operation: 'listNotificationPreferences' }
    | {
          readonly operation: 'setNotificationPreference';
          readonly category: NotificationCategory;
          readonly enabled: boolean;
      };

// The list answers every read, or one refusal answers every call.
export class FakeNotificationPreferencesGateway extends NotificationPreferencesGateway {
    readonly calls: NotificationPreferencesGatewayCall[] = [];
    private refusal: ApiError | null = null;

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override listNotificationPreferences(): Promise<
        Result<NotificationPreferencesResponse, ApiError>
    > {
        return this.respond(
            { operation: 'listNotificationPreferences' },
            A_NOTIFICATION_PREFERENCE_LIST,
        );
    }

    override setNotificationPreference(
        category: NotificationCategory,
        enabled: boolean,
    ): Promise<Result<null, ApiError>> {
        return this.respond(
            { operation: 'setNotificationPreference', category, enabled },
            null,
        );
    }

    private respond<T>(
        call: NotificationPreferencesGatewayCall,
        value: T,
    ): Promise<Result<T, ApiError>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
