import type { OutingResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingPhotoFile } from '../models/outing-photo-file';
import type { OutingPhotoUpload } from '../models/outing-photo-upload';

// R12: the photo of a memory, changed by whoever sees its date; it follows the visibility of the date.
export abstract class OutingMemoryPhotosGateway {
    abstract upload(
        outingId: string,
        outingMemoryId: string,
        photo: OutingPhotoUpload,
    ): Promise<Result<OutingResponse, ApiError>>;
    abstract remove(
        outingId: string,
        outingMemoryId: string,
    ): Promise<Result<null, ApiError>>;
    abstract getFile(
        outingId: string,
        outingMemoryId: string,
    ): Promise<Result<OutingPhotoFile, ApiError>>;
}
