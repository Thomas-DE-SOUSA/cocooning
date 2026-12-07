'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { OUTING_PHOTO_FORM_FIELD } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import { uploadOutingMemoryPhoto } from '../services/outing-photo-commands.service';
import { outingsModule } from '../services/outings-module.factory';

// R12: the photo of a memory, in a FormData within serverActions.bodySizeLimit of next.config.ts.
export async function outingsMemoryPhotoUploadAction(
    outingId: string,
    outingMemoryId: string,
    form: FormData,
): Promise<Result<null, ApiError>> {
    return uploadOutingMemoryPhoto(
        outingId,
        outingMemoryId,
        form.get(OUTING_PHOTO_FORM_FIELD),
        outingsModule().setOutingMemoryPhoto,
    );
}
