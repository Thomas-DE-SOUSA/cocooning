import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingPhotosGateway } from '../../domain/ports/outing-photos.gateway';

// R3: the photo of the date removed; a date without one is NOT_FOUND (OUTING_PHOTO_NOT_FOUND).
export class RemoveOutingPhotoUseCase {
    constructor(private readonly outingPhotosGateway: OutingPhotosGateway) {}

    execute(outingId: string): Promise<Result<null, ApiError>> {
        return this.outingPhotosGateway.remove(outingId);
    }
}
