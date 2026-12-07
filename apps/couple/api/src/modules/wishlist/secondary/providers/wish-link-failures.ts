import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishlistException } from '@cocooning/couple-server-business-logic/wishlist';
import type { WebReadingFailures } from '../../../../web-reading';

// Decision 0061: the refusals of « Remplir » and of the image it found, in the words of the wishes.
export const WISH_LINK_FAILURES: WebReadingFailures = {
    forbidden: () =>
        new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_LINK_FORBIDDEN,
            message: 'The address may not be read',
        }),
    unreadable: () =>
        new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_LINK_UNREADABLE,
            message: 'The address could not be read',
        }),
    tooLarge: (maxBytes) =>
        new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_PHOTO_TOO_LARGE,
            message: 'Wish photo too large',
            context: { max: maxBytes },
        }),
};
