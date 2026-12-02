import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { WishClaimRepository } from '../../domain/ports/wish-claim.repository';
import type { WishRepository } from '../../domain/ports/wish.repository';
import type { WishPreconditionService } from '../../domain/services/wish-precondition.service';
import { type WishView, toWishView } from '../mappers/wish-view.mapper';

export type RestoreWishCommand = {
    readonly wishId: string;
};

// R11: the author puts a wish set aside back in their wishes; the claim is read only for the partner's notification.
export class RestoreWishUseCase {
    constructor(
        private readonly wishRepository: WishRepository,
        private readonly wishPreconditionService: WishPreconditionService,
        private readonly wishClaimRepository: WishClaimRepository,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: RestoreWishCommand,
    ): Promise<WishView> {
        const wish = await this.wishPreconditionService.loadWish(
            context,
            command.wishId,
        );
        const claim = await this.wishClaimRepository.findByWish(
            context.coupleId,
            command.wishId,
        );
        wish.restore(context.userId, claim, this.dateTimeProvider.now());
        await this.wishRepository.save(wish);
        await this.eventPublishingService.publishAndClear([wish]);
        return toWishView(wish, context.userId, []);
    }
}
