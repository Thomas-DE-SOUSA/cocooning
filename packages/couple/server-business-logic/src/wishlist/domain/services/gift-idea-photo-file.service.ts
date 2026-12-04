import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { FileStorage } from '@cocooning/shared-kernel/ports';
import { WishlistException } from '../exceptions/wishlist.exception';
import type { GiftIdea } from '../models/gift-idea.aggregate';
import {
    existingGiftIdeaPhoto,
    giftIdeaPhotoFileKey,
} from '../value-objects/gift-idea-photo';
import type { WishPhotoContent } from '../value-objects/wish-photo-content.vo';
import type { WishPhotoFile } from './wish-photo-file.service';

// The files of the gift idea photos (decision 0067), through the FileStorage port (decision 0027).
export class GiftIdeaPhotoFileService {
    constructor(private readonly fileStorage: FileStorage) {}

    async store(key: string, content: WishPhotoContent): Promise<void> {
        await this.fileStorage.store({
            key,
            content: content.bytes,
            contentType: content.contentType,
        });
    }

    // The file an idea no longer names, if it named one.
    async discard(key: string | null): Promise<void> {
        if (key === null) return;
        await this.fileStorage.delete(key);
    }

    // An idea without photo answers not found; a photo whose file is gone is corrupted data.
    async read(giftIdea: GiftIdea): Promise<WishPhotoFile> {
        const { coupleId, photo: storedPhoto } = giftIdea.toSnapshot();
        const photo = existingGiftIdeaPhoto(storedPhoto);
        const file = await this.fileStorage.read(
            giftIdeaPhotoFileKey(coupleId, photo),
        );
        if (file !== null) return { photo, file };
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.GIFT_IDEA_DATA_CORRUPTED,
            message: 'Gift idea photo file missing',
        });
    }
}
