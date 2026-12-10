import 'server-only';
import type { SetNotificationPreferenceUseCase } from '@cocooning/couple-client-business-logic/messaging';
import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import {
    NotificationPreferenceParamsRequestSchema,
    SetNotificationPreferenceRequestSchema,
} from '@cocooning/couple-contract/messaging';
import { fail, type Result } from '@cocooning/shared-kernel/utils';
import { invalidInput } from './message-commands.service';

// core-frontend.md rule 14: a server action is a public endpoint, the category and the switch are validated again here (R18).
export async function setNotificationPreference(
    category: unknown,
    enabled: unknown,
    useCase: SetNotificationPreferenceUseCase,
): Promise<Result<null, ApiError>> {
    const params = NotificationPreferenceParamsRequestSchema.safeParse({
        category,
    });
    const body = SetNotificationPreferenceRequestSchema.safeParse({ enabled });
    if (!params.success || !body.success)
        return fail(invalidInput('Invalid notification preference'));
    return useCase.execute(params.data.category, body.data.enabled);
}
