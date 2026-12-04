import {
    type WishlistExceptionCode,
    WishlistExceptionCodeEnum,
} from '@cocooning/couple-contract/wishlist';
import {
    WishlistException,
    type WishPhoto,
} from '@cocooning/couple-server-business-logic/wishlist';
import { InstantPhotoContentTypeEnum } from '@cocooning/couple-shared-kernel/enums';
import { toEnumColumn } from './wishlist-columns';

type WishPhotoColumns = {
    readonly photoId: string | null;
    readonly photoContentType: string | null;
};

// The two columns are set together or not at all (decisions 0061, 0067); one without the other is corrupted data,
// answered with the code of the aggregate that holds them.
export const toStoredPhoto = (
    { photoId, photoContentType }: WishPhotoColumns,
    code: WishlistExceptionCode,
): WishPhoto | null => {
    if (photoId === null && photoContentType === null) return null;
    if (photoId === null || photoContentType === null) {
        throw new WishlistException({
            code,
            message: 'Incomplete photo columns',
        });
    }
    return {
        photoId,
        contentType: toEnumColumn(
            photoContentType,
            InstantPhotoContentTypeEnum,
            'PhotoContentType',
            code,
        ),
    };
};

export const toWishPhoto = (columns: WishPhotoColumns): WishPhoto | null =>
    toStoredPhoto(columns, WishlistExceptionCodeEnum.WISH_DATA_CORRUPTED);
