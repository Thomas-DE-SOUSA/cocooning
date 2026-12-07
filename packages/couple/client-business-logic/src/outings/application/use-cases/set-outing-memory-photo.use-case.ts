import type { OutingResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingPhotoUpload } from '../../domain/models/outing-photo-upload';
import type { OutingMemoryPhotosGateway } from '../../domain/ports/outing-memory-photos.gateway';

// R12: the photo of a memory, picked on the phone; the date comes back with the memory's new photoId.
export class SetOutingMemoryPhotoUseCase {
    constructor(
        private readonly outingMemoryPhotosGateway: OutingMemoryPhotosGateway,
    ) {}

    execute(
        outingId: string,
        outingMemoryId: string,
        photo: OutingPhotoUpload,
    ): Promise<Result<OutingResponse, ApiError>> {
        return this.outingMemoryPhotosGateway.upload(
            outingId,
            outingMemoryId,
            photo,
        );
    }
}
