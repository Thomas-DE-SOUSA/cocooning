'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnOuting } from '../services/outing-commands.service';
import { outingsModule } from '../services/outings-module.factory';

// R14: « On y retourne », back to the list with its memories.
export async function outingsOutingRevisitAction(
    outingId: string,
): Promise<Result<null, ApiError>> {
    const { revisitOuting } = outingsModule();
    return actOnOuting(outingId, (id) => revisitOuting.execute(id));
}
