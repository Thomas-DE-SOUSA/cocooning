import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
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

const CORRUPTED = WishlistExceptionCodeEnum.WISH_DATA_CORRUPTED;

// The two columns are set together or not at all (decision 0061); one without the other is corrupted data.
export const toWishPhoto = ({
    photoId,
    photoContentType,
}: WishPhotoColumns): WishPhoto | null => {
    if (photoId === null && photoContentType === null) return null;
    if (photoId === null || photoContentType === null) {
        throw new WishlistException({
            code: CORRUPTED,
            message: 'Incomplete wish photo',
        });
    }
    return {
        photoId,
        contentType: toEnumColumn(
            photoContentType,
            InstantPhotoContentTypeEnum,
            'WishPhotoContentType',
            CORRUPTED,
        ),
    };
};
