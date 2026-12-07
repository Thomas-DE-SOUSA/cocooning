'use server';

import type { ApiError } from '@cocooning/couple-client-business-logic/shared';
import type { OutingLinkPreviewResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import { previewOutingLink } from '../services/outing-photo-commands.service';
import { outingsModule } from '../services/outings-module.factory';

// R6: « Remplir », the name, the image, the address and the price range the page gives.
export async function outingsOutingLinkPreviewAction(
    url: string,
): Promise<Result<OutingLinkPreviewResponse, ApiError>> {
    return previewOutingLink(url, outingsModule().previewOutingLink);
}
