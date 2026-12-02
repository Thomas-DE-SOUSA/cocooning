import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import {
    type WishStatus,
    WishStatusEnum,
} from '@cocooning/couple-shared-kernel/enums';
import { WishlistException } from '../exceptions/wishlist.exception';

export class WishAccessValidator {
    // R5: the partner sees the wish, so the refusal may say why; it never depends on a claim (R7).
    static ensureAuthor(ownerId: string, userId: string): void {
        if (ownerId === userId) return;
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_RESERVED_TO_OWNER,
            message: 'Reserved to the author of the wish',
        });
    }

    // R9, R11: set aside an available wish, restore a set aside one.
    static ensureStatus(status: WishStatus, expected: WishStatus): void {
        if (status === expected) return;
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_STATUS_INVALID,
            message: 'The wish is not in the status this action needs',
        });
    }

    // R7, R9: never one's own wish, never a wish set aside.
    static ensureClaimable(
        ownerId: string,
        status: WishStatus,
        claimerId: string,
    ): void {
        if (ownerId === claimerId) {
            throw new WishlistException({
                code: WishlistExceptionCodeEnum.WISH_CLAIM_OWN_WISH,
                message: 'A partner cannot claim their own wish',
            });
        }
        if (status === WishStatusEnum.AVAILABLE) return;
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_CLAIM_WISH_SET_ASIDE,
            message: 'A wish set aside cannot be claimed',
        });
    }
}
