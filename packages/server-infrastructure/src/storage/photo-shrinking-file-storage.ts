import {
    FileStorage,
    type Logger,
    type StoredFile,
} from '@cocooning/shared-kernel/ports';
import {
    isPhoto,
    SHRUNK_PHOTO_CONTENT_TYPE,
    shrinkPhoto,
} from './shrink-photo';

// Platform decision 0024: every photo of every context is shrunk before it is written, so that a grid of photos
// downloads in a few hundred kilobytes. A photo sharp cannot read is kept as it came, with a warning.
export class PhotoShrinkingFileStorage extends FileStorage {
    constructor(
        private readonly storage: FileStorage,
        private readonly logger: Logger,
    ) {
        super();
        this.logger.setContext(PhotoShrinkingFileStorage.name);
    }

    override async store(file: StoredFile): Promise<void> {
        await this.storage.store(await this.shrunk(file));
    }

    override read(key: string): Promise<StoredFile | null> {
        return this.storage.read(key);
    }

    override delete(key: string): Promise<void> {
        return this.storage.delete(key);
    }

    private async shrunk(file: StoredFile): Promise<StoredFile> {
        if (!isPhoto(file.contentType)) return file;
        try {
            const content = await shrinkPhoto(file.content);
            return {
                key: file.key,
                content,
                contentType: SHRUNK_PHOTO_CONTENT_TYPE,
            };
        } catch (error) {
            this.logger.warn('Photo kept as it came: it could not be shrunk', {
                key: file.key,
                contentType: file.contentType,
                error,
            });
            return file;
        }
    }
}
