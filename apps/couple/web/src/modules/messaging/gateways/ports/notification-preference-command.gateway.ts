import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { NotificationCategory } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';

// R18: one category switched on or off for all the phones of the signed-in partner.
export abstract class NotificationPreferenceCommandGateway {
    abstract set(
        category: NotificationCategory,
        enabled: boolean,
    ): Promise<Result<null, ApiError>>;
}
