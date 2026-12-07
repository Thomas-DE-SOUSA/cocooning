import type { OutingLinkPreviewResponse } from '@cocooning/couple-contract/outings';
import type { Result } from '@cocooning/shared-kernel/utils';
import type { ApiError } from '../../../shared/api-error';
import type { OutingPhotosGateway } from '../../domain/ports/outing-photos.gateway';

// R6: « Remplir » reads the page of the link and saves nothing; mergeOutingLinkPreview puts it in the form.
export class PreviewOutingLinkUseCase {
    constructor(private readonly outingPhotosGateway: OutingPhotosGateway) {}

    execute(url: string): Promise<Result<OutingLinkPreviewResponse, ApiError>> {
        return this.outingPhotosGateway.previewLink({ url });
    }
}
