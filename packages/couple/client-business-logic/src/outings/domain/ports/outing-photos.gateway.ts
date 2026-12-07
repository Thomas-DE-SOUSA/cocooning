import type {
    OutingLinkPreviewResponse,
    OutingResponse,
    PreviewOutingLinkRequest,
    SetOutingPhotoFromLinkRequest,
} from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingPhotoFile } from '../models/outing-photo-file';
import type { OutingPhotoUpload } from '../models/outing-photo-upload';

// The photo of a date (R3) and « Remplir » (R6), grouped as for a wish; whoever sees the date changes its photo.
export abstract class OutingPhotosGateway {
    abstract upload(
        outingId: string,
        photo: OutingPhotoUpload,
    ): Promise<Result<OutingResponse, ApiError>>;
    abstract setFromLink(
        outingId: string,
        request: SetOutingPhotoFromLinkRequest,
    ): Promise<Result<OutingResponse, ApiError>>;
    abstract remove(outingId: string): Promise<Result<null, ApiError>>;
    abstract getFile(
        outingId: string,
    ): Promise<Result<OutingPhotoFile, ApiError>>;
    abstract previewLink(
        request: PreviewOutingLinkRequest,
    ): Promise<Result<OutingLinkPreviewResponse, ApiError>>;
}
