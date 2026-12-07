'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnOuting } from '../services/outing-commands.service';
import { outingsModule } from '../services/outings-module.factory';

// R2, R13: only the author of a date to do makes it private again.
export async function outingsOutingMakePrivateAction(
    outingId: string,
): Promise<Result<null, ApiError>> {
    const { makeOutingPrivate } = outingsModule();
    return actOnOuting(outingId, (id) => makeOutingPrivate.execute(id));
}
