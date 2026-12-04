import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishlistException } from '../exceptions/wishlist.exception';
import type { WishPhoto } from './wish-photo';

// R14: the photo of a gift idea has the shape, the formats and the bound of a wish photo (decision 0067).
export type GiftIdeaPhoto = WishPhoto;

// Decision 0027: the key starts with the coupleId; it never leaves the API.
export const giftIdeaPhotoFileKey = (
    coupleId: string,
    photo: GiftIdeaPhoto,
): string => `${coupleId}/gift-idea-photos/${photo.photoId}`;

// Reading or removing the photo of a gift idea without one answers not found.
export const existingGiftIdeaPhoto = (
    photo: GiftIdeaPhoto | null,
): GiftIdeaPhoto => {
    if (photo !== null) return photo;
    throw new WishlistException({
        code: WishlistExceptionCodeEnum.GIFT_IDEA_PHOTO_NOT_FOUND,
        message: 'The gift idea has no photo',
    });
};
