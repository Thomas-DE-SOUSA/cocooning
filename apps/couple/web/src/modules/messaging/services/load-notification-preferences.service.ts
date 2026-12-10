import 'server-only';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { NotificationPreferencesResponse } from '@cocooning/couple-contract/messaging';
import type { Result } from '@cocooning/shared-kernel/utils';
import { messagingModule } from './messaging-module.factory';

// Read by the "Nous" page with the session cookie of the request (decision 0036): my six categories (R18).
export function loadNotificationPreferences(): Promise<
    Result<NotificationPreferencesResponse, ApiError>
> {
    return messagingModule().listNotificationPreferences.execute();
}
