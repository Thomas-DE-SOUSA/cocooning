import type { OutingResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingPhotoUpload } from '../../domain/models/outing-photo-upload';
import type { OutingPhotosGateway } from '../../domain/ports/outing-photos.gateway';

// R3: the photo picked on the phone replaces the photo of the date; a new photoId comes back.
export class SetOutingPhotoUseCase {
    constructor(private readonly outingPhotosGateway: OutingPhotosGateway) {}

    execute(
        outingId: string,
        photo: OutingPhotoUpload,
    ): Promise<Result<OutingResponse, ApiError>> {
        return this.outingPhotosGateway.upload(outingId, photo);
    }
}
