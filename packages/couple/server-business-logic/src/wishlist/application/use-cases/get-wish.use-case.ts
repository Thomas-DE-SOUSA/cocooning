import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { WishClaimRepository } from '../../domain/ports/wish-claim.repository';
import type { WishPreconditionService } from '../../domain/services/wish-precondition.service';
import { type WishView, toWishView } from '../mappers/wish-view.mapper';

export type GetWishCommand = {
    readonly wishId: string;
};

// R1, R7: one wish of the couple; claimedByMe reads the reader's own claims only.
export class GetWishUseCase {
    constructor(
        private readonly wishPreconditionService: WishPreconditionService,
        private readonly wishClaimRepository: WishClaimRepository,
    ) {}

    async execute(
        context: ExecutionContext,
        command: GetWishCommand,
    ): Promise<WishView> {
        const wish = await this.wishPreconditionService.loadWish(
            context,
            command.wishId,
        );
        const claimedWishIds =
            await this.wishClaimRepository.findClaimedWishIdsOf(
                context.coupleId,
                context.userId,
            );
        return toWishView(wish, context.userId, claimedWishIds);
    }
}
