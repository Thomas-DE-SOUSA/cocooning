import { WishlistExceptionCodeEnum } from '@cocooning/couple-contract/wishlist';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import { WishlistException } from '../exceptions/wishlist.exception';
import type { WishClaim } from '../models/wish-claim.aggregate';
import type { WishClaimRepository } from '../ports/wish-claim.repository';

export class WishClaimPreconditionService {
    constructor(private readonly wishClaimRepository: WishClaimRepository) {}

    // R7: only the partner who claimed reaches the claim; the author gets the same answer as for no claim at all.
    async loadOwnClaim(
        context: ExecutionContext,
        wishId: string,
    ): Promise<WishClaim> {
        const claim = await this.wishClaimRepository.findOwnByWish(
            context.coupleId,
            context.userId,
            wishId,
        );
        if (claim !== null) return claim;
        throw new WishlistException({
            code: WishlistExceptionCodeEnum.WISH_CLAIM_NOT_FOUND,
            message: 'Wish claim not found',
        });
    }
}
