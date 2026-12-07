'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnOuting } from '../services/outing-commands.service';
import { outingsModule } from '../services/outings-module.factory';

// R1, R2: a private date of mine becomes ours.
export async function outingsOutingShareAction(
    outingId: string,
): Promise<Result<null, ApiError>> {
    const { shareOuting } = outingsModule();
    return actOnOuting(outingId, (id) => shareOuting.execute(id));
}
