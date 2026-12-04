import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import { WishlistException } from '../exceptions/wishlist.exception';

export class GiftIdeaStatusValidator {
    // R15: « Je vais l'offrir » on an idea not planned yet, « Je ne vais plus l'offrir » and « Acheté » on a planned one.
    static ensurePlanned(planned: boolean, expected: boolean): void {
        if (planned === expected) return;
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.GIFT_IDEA_STATUS_INVALID,
            message: 'The gift idea is not in the status this action needs',
        });
    }
}
