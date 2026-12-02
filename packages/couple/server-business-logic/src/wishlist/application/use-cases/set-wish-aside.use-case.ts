import type { EventPublishingService } from '@cocooning/shared-kernel/application';
import type { ExecutionContext } from '@cocooning/shared-kernel/domain';
import type { DateTimeProvider } from '@cocooning/shared-kernel/ports';
import type { WishClaimRepository } from '../../domain/ports/wish-claim.repository';
import type { WishRepository } from '../../domain/ports/wish.repository';
import type { WishPreconditionService } from '../../domain/services/wish-precondition.service';
import { type WishView, toWishView } from '../mappers/wish-view.mapper';

export type SetWishAsideCommand = {
    readonly wishId: string;
};

// R9, R10: the author sets their wish aside; the claim is read only for the partner's notification.
export class SetWishAsideUseCase {
    constructor(
        private readonly wishRepository: WishRepository,
        private readonly wishPreconditionService: WishPreconditionService,
        private readonly wishClaimRepository: WishClaimRepository,
        private readonly dateTimeProvider: DateTimeProvider,
        private readonly eventPublishingService: EventPublishingService,
    ) {}

    async execute(
        context: ExecutionContext,
        command: SetWishAsideCommand,
    ): Promise<WishView> {
        const wish = await this.wishPreconditionService.loadWish(
            context,
            command.wishId,
        );
        const claim = await this.wishClaimRepository.findByWish(
            context.coupleId,
            command.wishId,
        );
        wish.setAside(context.userId, claim, this.dateTimeProvider.now());
        await this.wishRepository.save(wish);
        await this.eventPublishingService.publishAndClear([wish]);
        return toWishView(wish, context.userId, []);
    }
}
