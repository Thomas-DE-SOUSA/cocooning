import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { WishClaim } from '../models/wish-claim.aggregate';
import type { Wish } from '../models/wish.aggregate';
import type { WishClaimRepository } from '../ports/wish-claim.repository';
import type { WishRepository } from '../ports/wish.repository';

export type ClaimedWish = {
    readonly claim: WishClaim;
    readonly wish: Wish;
};

// R8: « À offrir », the partner's own claims with their wishes, two batched reads, in the order of R4.
export class ClaimedWishesService {
    constructor(
        private readonly wishClaimRepository: WishClaimRepository,
        private readonly wishRepository: WishRepository,
    ) {}

    async loadOwnClaimedWishes(
        context: ExecutionContext,
    ): Promise<ReadonlyArray<ClaimedWish>> {
        const claims = await this.wishClaimRepository.findAllOwn(
            context.coupleId,
            context.userId,
        );
        const wishes = await this.wishRepository.findByIds(
            context.coupleId,
            claims.map((claim) => claim.wishId),
        );
        return wishes.flatMap((wish) =>
            claims
                .filter((claim) => claim.wishId === wish.id.getValue())
                .map((claim) => ({ claim, wish })),
        );
    }
}
