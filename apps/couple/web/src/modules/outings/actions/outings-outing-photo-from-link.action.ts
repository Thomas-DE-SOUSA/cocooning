'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { Result } from '@cocooning/shared-kernel/utils';
import { setOutingPhotoFromLink } from '../services/outing-photo-commands.service';
import { outingsModule } from '../services/outings-module.factory';

// R6: the image « Remplir » found becomes the photo of the saved date.
export async function outingsOutingPhotoFromLinkAction(
    outingId: string,
    imageUrl: string,
): Promise<Result<null, ApiError>> {
    return setOutingPhotoFromLink(
        outingId,
        imageUrl,
        outingsModule().setOutingPhotoFromLink,
    );
}
