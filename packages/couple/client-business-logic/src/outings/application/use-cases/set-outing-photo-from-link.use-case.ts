import type { OutingResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingPhotosGateway } from '../../domain/ports/outing-photos.gateway';

// R6: the image « Remplir » found becomes the photo, once the date is saved; a refusal (VALIDATION_ERROR) leaves the
// date saved without a photo.
export class SetOutingPhotoFromLinkUseCase {
    constructor(private readonly outingPhotosGateway: OutingPhotosGateway) {}

    execute(
        outingId: string,
        imageUrl: string,
    ): Promise<Result<OutingResponse, ApiError>> {
        return this.outingPhotosGateway.setFromLink(outingId, { imageUrl });
    }
}
