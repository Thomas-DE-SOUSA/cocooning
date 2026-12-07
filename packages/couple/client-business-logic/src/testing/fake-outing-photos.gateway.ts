import type {
    OutingLinkPreviewResponse,
    OutingResponse,
    PreviewOutingLinkRequest,
    SetOutingPhotoFromLinkRequest,
} from '@cocooning/couple-contract/outings';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { OutingPhotoFile } from '../outings/domain/models/outing-photo-file';
import type { OutingPhotoUpload } from '../outings/domain/models/outing-photo-upload';
import { OutingPhotosGateway } from '../outings/domain/ports/outing-photos.gateway';
import type { ApiError } from '../shared/api-error';
import {
    AN_OUTING_LINK_PREVIEW,
    AN_OUTING_PHOTO_FILE,
} from './outing-places-fixtures';
import { AN_OUTING } from './outings-fixtures';

export type OutingPhotosGatewayCall =
    | {
          readonly operation: 'upload';
          readonly outingId: string;
          readonly photo: OutingPhotoUpload;
      }
    | {
          readonly operation: 'setFromLink';
          readonly outingId: string;
          readonly request: SetOutingPhotoFromLinkRequest;
      }
    | { readonly operation: 'remove' | 'getFile'; readonly outingId: string }
    | {
          readonly operation: 'previewLink';
          readonly request: PreviewOutingLinkRequest;
      };

// One date, one file and one preview answer every call, or one refusal does.
export class FakeOutingPhotosGateway extends OutingPhotosGateway {
    readonly calls: OutingPhotosGatewayCall[] = [];
    private refusal: ApiError | null = null;

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override upload(outingId: string, photo: OutingPhotoUpload) {
        return this.respond<OutingResponse>(
            { operation: 'upload', outingId, photo },
            { ...AN_OUTING, outingId },
        );
    }

    override setFromLink(
        outingId: string,
        request: SetOutingPhotoFromLinkRequest,
    ) {
        return this.respond<OutingResponse>(
            { operation: 'setFromLink', outingId, request },
            { ...AN_OUTING, outingId },
        );
    }

    override remove(outingId: string) {
        return this.respond({ operation: 'remove', outingId }, null);
    }

    override getFile(outingId: string) {
        return this.respond<OutingPhotoFile>(
            { operation: 'getFile', outingId },
            AN_OUTING_PHOTO_FILE,
        );
    }

    override previewLink(request: PreviewOutingLinkRequest) {
        return this.respond<OutingLinkPreviewResponse>(
            { operation: 'previewLink', request },
            AN_OUTING_LINK_PREVIEW,
        );
    }

    private respond<T>(
        call: OutingPhotosGatewayCall,
        value: T,
    ): Promise<Result<T, ApiError>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
