import {
    type ApiError,
    ApiErrorCodeEnum,
} from '@cocooning/couple-client-business-logic/shared';
import type { NotificationCategory } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import { runServerAction } from '@/shared/application/server-action/run-server-action';
import { NotificationPreferenceCommandGateway } from '../ports/notification-preference-command.gateway';

export type SetNotificationPreferenceAction = (
    category: NotificationCategory,
    enabled: boolean,
) => Promise<Result<null, ApiError>>;

const UNREACHABLE: ApiError = {
    code: ApiErrorCodeEnum.NETWORK_ERROR,
    message: 'Notification preference server action unreachable',
    backendCode: null,
};

// A rejected action becomes NETWORK_ERROR (decision 0035).
export class ServerActionNotificationPreferenceCommandGateway extends NotificationPreferenceCommandGateway {
    constructor(private readonly action: SetNotificationPreferenceAction) {
        super();
    }

    override set(
        category: NotificationCategory,
        enabled: boolean,
    ): Promise<Result<null, ApiError>> {
        return runServerAction(
            () => this.action(category, enabled),
            UNREACHABLE,
        );
    }
}
