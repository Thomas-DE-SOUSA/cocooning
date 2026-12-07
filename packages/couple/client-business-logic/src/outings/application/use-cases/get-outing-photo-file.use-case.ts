import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingPhotoFile } from '../../domain/models/outing-photo-file';
import type { OutingPhotosGateway } from '../../domain/ports/outing-photos.gateway';

// R1, R3: the bytes of the photo of a date I see, for the route handler of the web app.
export class GetOutingPhotoFileUseCase {
    constructor(private readonly outingPhotosGateway: OutingPhotosGateway) {}

    execute(outingId: string): Promise<Result<OutingPhotoFile, ApiError>> {
        return this.outingPhotosGateway.getFile(outingId);
    }
}
