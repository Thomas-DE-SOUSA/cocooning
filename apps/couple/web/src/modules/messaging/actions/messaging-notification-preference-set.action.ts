'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { NotificationCategory } from '@cocooning/couple-shared-kernel/enums';
import type { Result } from '@cocooning/shared-kernel/utils';
import { messagingModule } from '../services/messaging-module.factory';
import { setNotificationPreference } from '../services/notification-preference-commands.service';

export async function messagingNotificationPreferenceSetAction(
    category: NotificationCategory,
    enabled: boolean,
): Promise<Result<null, ApiError>> {
    return setNotificationPreference(
        category,
        enabled,
        messagingModule().setNotificationPreference,
    );
}
