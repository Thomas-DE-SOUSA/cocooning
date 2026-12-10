'use server';

import type { ApiRefusal } from '@cocooning/couple-client-business-logic/shared';
import type { UrgentAlertResponse } from '@cocooning/couple-contract/messaging';
import type { Result } from '@cocooning/shared-kernel/utils';
import { messagingModule } from '../services/messaging-module.factory';

// R19: no input to validate again; the API admits the alert or refuses it with the seconds left (R20).
export async function messagingUrgentAlertSendAction(): Promise<
    Result<UrgentAlertResponse, ApiRefusal>
> {
    return messagingModule().sendUrgentAlert.execute();
}
