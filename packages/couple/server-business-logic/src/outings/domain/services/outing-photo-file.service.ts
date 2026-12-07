import { OutingsExceptionCodeEnum } from '@cocooning/couple-contract/outings';
import type { FileStorage, StoredFile } from '@cocooning/shared-kernel/ports';
import { OutingsException } from '../exceptions/outings.exception';
import {
    type OutingPhoto,
    existingOutingPhoto,
    outingPhotoFileKey,
} from '../value-objects/outing-photo';
import type { OutingPhotoContent } from '../value-objects/outing-photo-content.vo';

export type OutingPhotoFile = {
    readonly photo: OutingPhoto;
    readonly file: StoredFile;
};

// The files of the photos of the dates and their memories (decision 0069), through the FileStorage port (decision 0027).
export class OutingPhotoFileService {
    constructor(private readonly fileStorage: FileStorage) {}

    async store(key: string, content: OutingPhotoContent): Promise<void> {
        await this.fileStorage.store({
            key,
            content: content.bytes,
            contentType: content.contentType,
        });
    }

    // The file a date or a memory no longer names, if it named one.
    async discard(key: string | null): Promise<void> {
        if (key === null) return;
        await this.fileStorage.delete(key);
    }

    // The files of a deleted date and of its memories, in one batch.
    async discardAll(keys: ReadonlyArray<string>): Promise<void> {
        await Promise.all(keys.map((key) => this.fileStorage.delete(key)));
    }

    // No photo answers not found; a photo whose file is gone is corrupted data.
    async read(
        coupleId: string,
        storedPhoto: OutingPhoto | null,
    ): Promise<OutingPhotoFile> {
        const photo = existingOutingPhoto(storedPhoto);
        const file = await this.fileStorage.read(
            outingPhotoFileKey(coupleId, photo),
        );
        if (file !== null) return { photo, file };
        throw new OutingsException({
            code: OutingsExceptionCodeEnum.OUTING_DATA_CORRUPTED,
            message: 'Outing photo file missing',
        });
    }
}
