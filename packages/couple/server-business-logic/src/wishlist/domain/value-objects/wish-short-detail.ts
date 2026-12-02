import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WISH_DETAIL_MAX_LENGTH } from '@cocooning/couple-shared-kernel/limits';
import { WishlistException } from '../exceptions/wishlist.exception';

export type WishShortDetailField = 'size' | 'shoeSize' | 'color';

// R2: size, shoe size and colour are free short texts, trimmed, at most WISH_DETAIL_MAX_LENGTH signs; blank is none.
export const toWishShortDetail = (
    raw: string | null,
    field: WishShortDetailField,
): string | null => {
    const value = raw === null ? '' : raw.trim();
    if (value.length === 0) return null;
    if (value.length <= WISH_DETAIL_MAX_LENGTH) return value;
    throw new WishlistException({
        code: WishlistExceptionCodeEnum.WISH_DETAIL_INVALID,
        message: 'Invalid wish detail',
        context: { field, max: WISH_DETAIL_MAX_LENGTH },
    });
};
