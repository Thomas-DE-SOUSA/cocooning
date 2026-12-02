import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { WishClaimRepository } from '../../domain/ports/wish-claim.repository';
import type { WishClaimPreconditionService } from '../../domain/services/wish-claim-precondition.service';
import type { WishPreconditionService } from '../../domain/services/wish-precondition.service';
import {
    type WishClaimView,
    toWishClaimView,
} from '../mappers/wish-claim-view.mapper';

export type MarkWishClaimPurchasedCommand = {
    readonly wishId: string;
    readonly purchased: boolean;
};

// R8: the partner who claimed ticks or clears « Acheté »; the author never sees it.
export class MarkWishClaimPurchasedUseCase {
    constructor(
        private readonly wishClaimRepository: WishClaimRepository,
        private readonly wishClaimPreconditionService: WishClaimPreconditionService,
        private readonly wishPreconditionService: WishPreconditionService,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: MarkWishClaimPurchasedCommand,
    ): Promise<WishClaimView> {
        const claim = await this.wishClaimPreconditionService.loadOwnClaim(
            context,
            command.wishId,
        );
        const wish = await this.wishPreconditionService.loadWish(
            context,
            command.wishId,
        );
        claim.markPurchased(command.purchased, this.dateTimeProvider.now());
        await this.wishClaimRepository.save(claim);
        await this.eventPublishingService.publishAndClear([claim]);
        return toWishClaimView({ claim, wish }, context.userId);
    }
}
