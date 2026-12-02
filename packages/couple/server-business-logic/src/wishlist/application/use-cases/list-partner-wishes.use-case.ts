import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { WishClaimRepository } from '../../domain/ports/wish-claim.repository';
import type { WishRepository } from '../../domain/ports/wish.repository';
import { type WishView, toWishViews } from '../mappers/wish-view.mapper';

// R1, R4, R7: « Ses envies », set aside ones included (R9), each telling whether the reader claimed it.
export class ListPartnerWishesUseCase {
    constructor(
        private readonly wishRepository: WishRepository,
        private readonly wishClaimRepository: WishClaimRepository,
    ) {}

    async execute(context: ExecutionContext): Promise<ReadonlyArray<WishView>> {
        const wishes = await this.wishRepository.findAllOfPartner(
            context.coupleId,
            context.userId,
        );
        const claimedWishIds =
            await this.wishClaimRepository.findClaimedWishIdsOf(
                context.coupleId,
                context.userId,
            );
        return toWishViews(wishes, context.userId, claimedWishIds);
    }
}
