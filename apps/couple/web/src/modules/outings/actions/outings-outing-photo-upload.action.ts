'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import { OUTING_PHOTO_FORM_FIELD } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import { uploadOutingPhoto } from '../services/outing-photo-commands.service';
import { outingsModule } from '../services/outings-module.factory';

// R3: the photo arrives in a FormData, within serverActions.bodySizeLimit of next.config.ts.
export async function outingsOutingPhotoUploadAction(
    outingId: string,
    form: FormData,
): Promise<Result<null, ApiError>> {
    return uploadOutingPhoto(
        outingId,
        form.get(OUTING_PHOTO_FORM_FIELD),
        outingsModule().setOutingPhoto,
    );
}
