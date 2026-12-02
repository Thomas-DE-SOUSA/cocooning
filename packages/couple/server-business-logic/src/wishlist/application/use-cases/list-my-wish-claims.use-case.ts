import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { ClaimedWishesService } from '../../domain/services/claimed-wishes.service';
import {
    type WishClaimView,
    toWishClaimViews,
} from '../mappers/wish-claim-view.mapper';

// R8, R10: « À offrir », the wishes the partner claimed, set aside ones included, in the order of R4.
export class ListMyWishClaimsUseCase {
    constructor(private readonly claimedWishesService: ClaimedWishesService) {}

    async execute(
        context: ExecutionContext,
    ): Promise<ReadonlyArray<WishClaimView>> {
        const claimedWishes =
            await this.claimedWishesService.loadOwnClaimedWishes(context);
        return toWishClaimViews(claimedWishes, context.userId);
    }
}
