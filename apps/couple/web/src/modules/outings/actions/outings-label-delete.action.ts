'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { deleteOutingLabel } from '../services/outing-label-commands.service';
import { outingsModule } from '../services/outings-module.factory';

// R8: a label no date I see carries, other than Restaurant.
export async function outingsLabelDeleteAction(
    outingLabelId: string,
): Promise<Result<null, ApiError>> {
    return deleteOutingLabel(outingLabelId, outingsModule().deleteOutingLabel);
}
