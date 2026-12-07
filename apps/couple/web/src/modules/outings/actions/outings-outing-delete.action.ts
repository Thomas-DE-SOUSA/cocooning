'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnOuting } from '../services/outing-commands.service';
import { outingsModule } from '../services/outings-module.factory';

// R1: either partner deletes a shared date, its memories and photos with it.
export async function outingsOutingDeleteAction(
    outingId: string,
): Promise<Result<null, ApiError>> {
    const { deleteOuting } = outingsModule();
    return actOnOuting(outingId, (id) => deleteOuting.execute(id));
}
