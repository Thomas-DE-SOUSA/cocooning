import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingPhotoFile } from '../../domain/models/outing-photo-file';
import type { OutingMemoryPhotosGateway } from '../../domain/ports/outing-memory-photos.gateway';

// R1, R12: the bytes of the photo of a memory of a date I see, for the route handler of the web app.
export class GetOutingMemoryPhotoFileUseCase {
    constructor(
        private readonly outingMemoryPhotosGateway: OutingMemoryPhotosGateway,
    ) {}

    execute(
        outingId: string,
        outingMemoryId: string,
    ): Promise<Result<OutingPhotoFile, ApiError>> {
        return this.outingMemoryPhotosGateway.getFile(outingId, outingMemoryId);
    }
}
