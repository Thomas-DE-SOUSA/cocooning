import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { FileStorage, StoredFile } from '@cocooning/shared-kernel/ports';
import { WishlistException } from '../exceptions/wishlist.exception';
import type { Wish } from '../models/wish.aggregate';
import {
    type WishPhoto,
    existingWishPhoto,
    wishPhotoFileKey,
} from '../value-objects/wish-photo';
import type { WishPhotoContent } from '../value-objects/wish-photo-content.vo';

export type WishPhotoFile = {
    readonly photo: WishPhoto;
    readonly file: StoredFile;
};

// The files of the wish photos (decision 0061), through the FileStorage port of messaging (decision 0027).
export class WishPhotoFileService {
    constructor(private readonly fileStorage: FileStorage) {}

    async store(key: string, content: WishPhotoContent): Promise<void> {
        await this.fileStorage.store({
            key,
            content: content.bytes,
            contentType: content.contentType,
        });
    }

    // The file a wish no longer names, if it named one.
    async discard(key: string | null): Promise<void> {
        if (key === null) return;
        await this.fileStorage.delete(key);
    }

    // A wish without photo answers not found; a photo whose file is gone is corrupted data.
    async read(wish: Wish): Promise<WishPhotoFile> {
        const photo = existingWishPhoto(wish.photo);
        const file = await this.fileStorage.read(
            wishPhotoFileKey(wish.coupleId, photo),
        );
        if (file !== null) return { photo, file };
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_DATA_CORRUPTED,
            message: 'Wish photo file missing',
        });
    }
}
