import type { OutingResponse } from '@cocooning/couple-contract/outings';
import { fail, ok, type Result } from '@cocooning/shared-kernel/utils';
import type { OutingPhotoFile } from '../outings/domain/models/outing-photo-file';
import type { OutingPhotoUpload } from '../outings/domain/models/outing-photo-upload';
import { OutingMemoryPhotosGateway } from '../outings/domain/ports/outing-memory-photos.gateway';
import type { ApiError } from '../shared/api-error';
import { AN_OUTING_PHOTO_FILE } from './outing-places-fixtures';
import { A_DONE_OUTING } from './outings-fixtures';

type MemoryOf = { readonly outingId: string; readonly outingMemoryId: string };

export type OutingMemoryPhotosGatewayCall =
    | (MemoryOf & {
          readonly operation: 'upload';
          readonly photo: OutingPhotoUpload;
      })
    | (MemoryOf & { readonly operation: 'remove' | 'getFile' });

// One date done and one file answer every call, or one refusal does.
export class FakeOutingMemoryPhotosGateway extends OutingMemoryPhotosGateway {
    readonly calls: OutingMemoryPhotosGatewayCall[] = [];
    private refusal: ApiError | null = null;

    givenRefusal(error: ApiError): void {
        this.refusal = error;
    }

    override upload(
        outingId: string,
        outingMemoryId: string,
        photo: OutingPhotoUpload,
    ) {
        return this.respond<OutingResponse>(
            { operation: 'upload', outingId, outingMemoryId, photo },
            { ...A_DONE_OUTING, outingId },
        );
    }

    override remove(outingId: string, outingMemoryId: string) {
        return this.respond(
            { operation: 'remove', outingId, outingMemoryId },
            null,
        );
    }

    override getFile(outingId: string, outingMemoryId: string) {
        return this.respond<OutingPhotoFile>(
            { operation: 'getFile', outingId, outingMemoryId },
            AN_OUTING_PHOTO_FILE,
        );
    }

    private respond<T>(
        call: OutingMemoryPhotosGatewayCall,
        value: T,
    ): Promise<Result<T, ApiError>> {
        this.calls.push(call);
        return Promise.resolve(
            this.refusal === null ? ok(value) : fail(this.refusal),
        );
    }
}
