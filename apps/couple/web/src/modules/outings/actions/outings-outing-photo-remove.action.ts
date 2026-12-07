'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { actOnOuting } from '../services/outing-commands.service';
import { outingsModule } from '../services/outings-module.factory';

// R3: the photo of the date taken off in its sheet.
export async function outingsOutingPhotoRemoveAction(
    outingId: string,
): Promise<Result<null, ApiError>> {
    const { removeOutingPhoto } = outingsModule();
    return actOnOuting(outingId, (id) => removeOutingPhoto.execute(id));
}
