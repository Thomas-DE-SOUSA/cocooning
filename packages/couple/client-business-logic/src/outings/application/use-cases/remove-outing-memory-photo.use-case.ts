import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingMemoryPhotosGateway } from '../../domain/ports/outing-memory-photos.gateway';

// R12: the photo of a memory removed; a memory without one is NOT_FOUND (OUTING_PHOTO_NOT_FOUND).
export class RemoveOutingMemoryPhotoUseCase {
    constructor(
        private readonly outingMemoryPhotosGateway: OutingMemoryPhotosGateway,
    ) {}

    execute(
        outingId: string,
        outingMemoryId: string,
    ): Promise<Result<null, ApiError>> {
        return this.outingMemoryPhotosGateway.remove(outingId, outingMemoryId);
    }
}
